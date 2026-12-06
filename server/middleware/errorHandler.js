import { env } from '../config/env.js';

export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  let statusCode = error.statusCode ?? error.status ?? 500;
  let message = error.message ?? 'Internal server error.';

  if (error.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid resource identifier.';
  } else if (error.name === 'ValidationError') {
    statusCode = 400;
    message = 'Request validation failed.';
  } else if (error.code === 11000) {
    statusCode = 409;
    message = 'A record with that value already exists.';
  } else if (error.name === 'MulterError') {
    statusCode = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    message =
      error.code === 'LIMIT_FILE_SIZE'
        ? 'Uploaded file exceeds the 5 MB limit.'
        : 'Uploaded files do not meet the upload limits.';
  }

  if (statusCode < 400 || statusCode > 599) {
    statusCode = 500;
  }

  if (statusCode >= 500) {
    console.error(error);
  }

  const response = {
    success: false,
    error: {
      message:
        env.nodeEnv === 'production' && statusCode >= 500
          ? 'Internal server error.'
          : message
    }
  };

  if (env.nodeEnv !== 'production' && error.stack) {
    response.error.stack = error.stack;
  }

  return res.status(statusCode).json(response);
}
