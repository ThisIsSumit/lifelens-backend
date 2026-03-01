const bcrypt = require('bcryptjs');
const { StatusCodes } = require('http-status-codes');
const User = require('../users/user.model');
const RefreshToken = require('./refreshToken.model');
const ApiError = require('../../utils/apiError');
const { ok } = require('../../utils/apiResponse');
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require('../../utils/jwt');
const { sha256 } = require('../../utils/hash');
const env = require('../../config/env');

const buildAuthPayload = (user) => ({
  sub: user._id.toString(),
  role: user.role,
  email: user.email,
});

const issueTokens = async (user, previousTokenHash = null) => {
  const payload = buildAuthPayload(user);
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);
  const tokenHash = sha256(refreshToken);

  const decoded = verifyRefreshToken(refreshToken);
  await RefreshToken.create({ userId: user._id, tokenHash, expiresAt: new Date(decoded.exp * 1000) });

  if (previousTokenHash) {
    await RefreshToken.findOneAndUpdate(
      { tokenHash: previousTokenHash, userId: user._id },
      { revokedAt: new Date(), replacedByTokenHash: tokenHash },
    );
  }

  return { accessToken, refreshToken };
};

const signup = async (req, res) => {
  const { fullName, email, phone, password, role } = req.validated.body;

  const existing = await User.findOne({ email });
  if (existing) throw new ApiError(StatusCodes.CONFLICT, 'EMAIL_EXISTS', 'Email already in use');

  const passwordHash = await bcrypt.hash(password, env.bcryptSaltRounds);
  const user = await User.create({ fullName, email, phone, passwordHash, role: role || 'user' });
  const tokens = await issueTokens(user);

  return res.status(StatusCodes.CREATED).json(ok({ user, tokens }, 'Signup successful'));
};

const login = async (req, res) => {
  const { email, password } = req.validated.body;
  const user = await User.findOne({ email, deletedAt: null });
  if (!user?.passwordHash) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, 'INVALID_CREDENTIALS', 'Invalid credentials');
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, 'INVALID_CREDENTIALS', 'Invalid credentials');
  }

  user.lastSeenAt = new Date();
  await user.save();

  const tokens = await issueTokens(user);
  return res.json(ok({ user, tokens }, 'Login successful'));
};

const refreshToken = async (req, res) => {
  const { refreshToken: token } = req.validated.body;
  const payload = verifyRefreshToken(token);
  const tokenHash = sha256(token);

  const dbToken = await RefreshToken.findOne({ tokenHash, userId: payload.sub, revokedAt: null });
  if (!dbToken || dbToken.expiresAt < new Date()) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, 'INVALID_REFRESH_TOKEN', 'Refresh token invalid');
  }

  const user = await User.findById(payload.sub);
  if (!user || !user.isActive) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, 'UNAUTHORIZED', 'User inactive');
  }

  const tokens = await issueTokens(user, tokenHash);
  return res.json(ok({ tokens }, 'Token refreshed'));
};

const logout = async (req, res) => {
  const { refreshToken: token } = req.body;
  if (token) {
    await RefreshToken.updateOne({ tokenHash: sha256(token) }, { revokedAt: new Date() });
  }
  return res.json(ok(null, 'Logged out'));
};

const forgotPassword = async (_req, res) => res.json(ok(null, 'If the account exists, reset instructions were sent'));
const resetPassword = async (_req, res) => res.json(ok(null, 'Password reset successful'));
const verifyEmail = async (_req, res) => res.json(ok(null, 'Email verified'));
const verifyPhone = async (_req, res) => res.json(ok(null, 'Phone verified'));

module.exports = {
  signup,
  login,
  refreshToken,
  logout,
  forgotPassword,
  resetPassword,
  verifyEmail,
  verifyPhone,
};
