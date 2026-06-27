/**
 * Global Error Handler Middleware
 * Catch all unhandled errors and return a sanitized response.
 */
const errorHandler = (err, req, res, next) => {
  // Log the full error to the terminal for developers
  console.error('❌ [SERVER ERROR]:', {
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    body: req.body
  });

  // Check if it's a Sequelize validation error or similar
  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({
      error: 'Validation Error',
      details: err.errors.map(e => e.message)
    });
  }

  // Check for API Quota Exhaustion
  if (err.isQuotaExhausted || err.status === 429) {
    return res.status(429).json({
      error: 'Quota Exhausted',
      message: err.message || 'API limit has been exhausted. Please try again later.'
    });
  }

  // Generic production response
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'production' 
      ? 'An unexpected error occurred. Please try again later.' 
      : err.message
  });
};

module.exports = errorHandler;
