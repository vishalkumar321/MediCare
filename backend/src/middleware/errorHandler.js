export const errorHandler = (err, req, res, next) => {
  console.error('[Error]:', err.stack);

  let statusCode = res.statusCode !== 200 ? res.statusCode : 500;
  let message = err.message || 'Internal Server Error';
  let code = err.code || 'INTERNAL_ERROR';

  if (err.name === 'ValidationError') {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
  } else if (err.name === 'UnauthorizedError' || err.message.includes('Token') || err.message.includes('jwt')) {
    statusCode = 401;
    code = 'UNAUTHORIZED';
    message = 'Invalid or expired token.';
  } else if (err.message.includes('already exists')) {
    statusCode = 409;
    code = 'CONFLICT';
  } else if (err.status) {
    statusCode = err.status;
  }

  // Hide stack traces in production
  const isProduction = process.env.NODE_ENV === 'production';
  if (isProduction && statusCode === 500) {
    message = 'Something went wrong. Please try again later.';
  }

  res.status(statusCode).json({
    success: false,
    message,
    code,
    ...(isProduction ? {} : { stack: err.stack }),
  });
};
