const { StatusCodes } = require('http-status-codes');
const { fail } = require('../utils/apiResponse');

const notFound = (req, res) => {
  res.status(StatusCodes.NOT_FOUND).json(fail('NOT_FOUND', `Route ${req.originalUrl} not found`));
};

const errorHandler = (err, req, res, _next) => {
  const status = err.statusCode || StatusCodes.INTERNAL_SERVER_ERROR;
  req.log?.error({ err, requestId: req.requestId }, 'Request failed');
  res
    .status(status)
    .json(fail(err.code || 'INTERNAL_ERROR', err.message || 'Unexpected server error', err.details));
};

module.exports = { notFound, errorHandler };
