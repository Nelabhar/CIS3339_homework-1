const mongoose = require('mongoose');
const Student = require('../models/Student');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

const RETRY_DELAY_MS = 5000;

// Fail fast instead of silently queueing queries while MongoDB is unavailable.
mongoose.set('bufferCommands', false);
mongoose.set('strictQuery', true);
// Collections and indexes are created explicitly by initializeDatabase() below,
// so turn off Mongoose's implicit background creation to avoid racing with it.
mongoose.set('autoCreate', false);
mongoose.set('autoIndex', false);

/**
 * Create the collections and indexes the application needs.
 * Safe to run on every startup and on an empty or nonexistent database.
 */
async function initializeDatabase() {
    for (const model of [Student, Course, Enrollment]) {
        try {
            await model.createCollection();
        } catch (error) {
            // The collection already exists (normal on every start after the first one).
            if (error.code !== 48 && error.codeName !== 'NamespaceExists') throw error;
        }
        await model.syncIndexes();
    }
}

/**
 * Connect to MongoDB and initialize the schema. If MongoDB is not reachable,
 * keep retrying in the background so the server can recover once it starts.
 */
async function connectWithRetry(uri) {
    try {
        await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
        await initializeDatabase();
        console.log(`Connected to MongoDB at ${redact(uri)}`);
    } catch (error) {
        console.error(`MongoDB connection failed (${error.message}). Retrying in ${RETRY_DELAY_MS / 1000}s...`);
        await mongoose.disconnect().catch(() => {});
        setTimeout(() => connectWithRetry(uri), RETRY_DELAY_MS);
    }
}

function isConnected() {
    return mongoose.connection.readyState === 1;
}

function redact(uri) {
    return uri.replace(/\/\/([^@/]+)@/, '//***@');
}

mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB disconnected.');
});
mongoose.connection.on('reconnected', () => {
    console.log('MongoDB reconnected.');
});

module.exports = { connectWithRetry, isConnected };
