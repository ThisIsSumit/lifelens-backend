const { StatusCodes } = require('http-status-codes');
const User = require('../modules/users/user.model');
const ApiError = require('../utils/apiError');
const { verifyAccessToken } = require('../utils/jwt');

const auth = async (req, _res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      throw new ApiError(StatusCodes.UNAUTHORIZED, 'UNAUTHORIZED', 'Missing bearer token');
    }

    const token = header.slice(7);
    const payload = verifyAccessToken(token);
    const user = await User.findById(payload.sub);
    if (!user?.isActive) {
      throw new ApiError(StatusCodes.UNAUTHORIZED, 'UNAUTHORIZED', 'Invalid user');
    }

    req.user = user;
    req.auth = payload;
    next();
  } catch (error) {
    next(
      error instanceof ApiError
        ? error
        : new ApiError(StatusCodes.UNAUTHORIZED, 'UNAUTHORIZED', 'Invalid or expired token'),
    );
  }
};

module.exports = auth;
