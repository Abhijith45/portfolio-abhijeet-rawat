const { logger } = require('../utils/logger');

/**
 * Centralized Global Express Error Handler Middleware
 */
const errorHandler = (err, req, res, next) => {
    // If response was already sent, delegate to default Express error handler
    if (res.headersSent) {
        return next(err);
    }

    let statusCode = err.statusCode || err.status || 500;
    let message = err.message || 'Internal Server Error';

    // SEC-07: Normalize Mongoose & Express parser errors to appropriate 4xx codes
    if (err.name === 'CastError') {
        statusCode = 400;
        message = 'Invalid resource identifier format';
    } else if (err.name === 'ValidationError') {
        statusCode = 400;
        const messages = Object.values(err.errors || {}).map((val) => val.message);
        message = messages.length > 0 ? messages.join('. ') : 'Validation failed';
    } else if (err.code === 11000) {
        statusCode = 409;
        const fields = Object.keys(err.keyValue || {});
        message = fields.length > 0 ? `Duplicate entry for ${fields.join(', ')}` : 'Resource already exists';
    } else if (err.type === 'entity.too.large') {
        statusCode = 413;
        message = 'Request payload exceeds permitted size limit';
    }

    const isServerError = statusCode >= 500;
    const component = `express:${req.method}:${req.baseUrl || req.path || '/'}`;

    // Log to Winston & Dispatch to Webhook for 5xx errors or explicit error logs
    logger.error(message, {
        component,
        statusCode,
        severity: isServerError ? 'ERROR' : 'WARN',
        stack: err.stack || 'N/A',
        sendToWebhook: isServerError,
    });

    res.status(statusCode).json({
        success: false,
        message: isServerError && process.env.NODE_ENV === 'production'
            ? 'Internal server error. Please try again later.'
            : message,
        ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
    });
};

module.exports = errorHandler;
