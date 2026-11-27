const mongoose = require('mongoose');
const { isConnected } = require('../db/connection');

/** Error with an HTTP status code, thrown by route handlers. */
class HttpError extends Error {
    constructor(status, message, details) {
        super(message);
        this.status = status;
        this.details = details;
    }
}

/** Reject API requests with 503 while MongoDB is unavailable. */
function requireDatabase(_req, _res, next) {
    if (!isConnected()) {
        return next(new HttpError(503, 'The database is not available. Make sure MongoDB is running and try again.'));
    }
    next();
}

function notFound(req, _res, next) {
    next(new HttpError(404, `API route not found: ${req.method} ${req.originalUrl}`));
}

/** Convert any error into a consistent JSON response: { error, details? }. */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
    if (err instanceof HttpError) {
        return res.status(err.status).json({ error: err.message, ...(err.details && { details: err.details }) });
    }

    if (err instanceof mongoose.Error.ValidationError) {
        const details = Object.fromEntries(Object.entries(err.errors).map(([field, e]) => [field, e.message]));
        return res.status(400).json({ error: `${Object.values(details).join('. ')}.`, details });
    }

    if (err instanceof mongoose.Error.CastError) {
        return res.status(400).json({ error: `Invalid value for ${err.path}.` });
    }

    if (err && err.code === 11000) {
        return res.status(409).json({ error: 'A record with the same unique value already exists.' });
    }

    if (err && err.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'Request body must be valid JSON.' });
    }

    if (err && (err.name === 'MongoNetworkError' || err.name === 'MongoServerSelectionError' || err.name === 'MongoNotConnectedError')) {
        return res.status(503).json({ error: 'The database is not available. Make sure MongoDB is running and try again.' });
    }

    console.error('Unexpected error:', err);
    res.status(500).json({ error: 'Internal server error' });
}

module.exports = { HttpError, requireDatabase, notFound, errorHandler };
