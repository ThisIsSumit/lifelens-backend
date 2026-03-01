const { StatusCodes } = require('http-status-codes');
const ApiError = require('../utils/apiError');

const rbac = (...roles) => (req, _res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new ApiError(StatusCodes.FORBIDDEN, 'FORBIDDEN', 'Insufficient permissions'));
  }
  return next();
};

module.exports = rbac;
