const express = require('express');
const validate = require('../../middlewares/validate');
const { authLimiter } = require('../../middlewares/rateLimit');
const asyncHandler = require('../../utils/asyncHandler');
const controller = require('./auth.controller');
const { signupSchema, loginSchema, refreshSchema } = require('./auth.validation');

const router = express.Router();

router.post('/auth/signup', authLimiter, validate(signupSchema), asyncHandler(controller.signup));
router.post('/auth/login', authLimiter, validate(loginSchema), asyncHandler(controller.login));
router.post('/auth/refresh-token', authLimiter, validate(refreshSchema), asyncHandler(controller.refreshToken));
router.post('/auth/logout', asyncHandler(controller.logout));
router.post('/auth/forgot-password', asyncHandler(controller.forgotPassword));
router.post('/auth/reset-password', asyncHandler(controller.resetPassword));
router.post('/auth/verify-email', asyncHandler(controller.verifyEmail));
router.post('/auth/verify-phone', asyncHandler(controller.verifyPhone));

module.exports = router;
