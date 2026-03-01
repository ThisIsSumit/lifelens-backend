const { StatusCodes } = require('http-status-codes');
const ApiError = require('../utils/apiError');

const validate = (schema) => (req, _res, next) => {
  const result = schema.safeParse({ body: req.body, query: req.query, params: req.params });
  if (!result.success) {
    return next(
      new ApiError(
        StatusCodes.BAD_REQUEST,
        'VALIDATION_ERROR',
        'Invalid request payload',
        result.error.flatten(),
      ),
    );
  }

  req.validated = result.data;
  return next();
};

module.exports = validate;
