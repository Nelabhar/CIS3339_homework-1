const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const { connectWithRetry, isConnected } = require('./db/connection');
const { requireDatabase, notFound, errorHandler } = require('./middleware/errors');
const studentRoutes = require('./routes/students');
const { router: courseRoutes } = require('./routes/courses');
const enrollmentRoutes = require('./routes/enrollments');

const PORT = Number(process.env.PORT) || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cis3339_homework1';
const DIST_DIR = path.join(__dirname, '..', 'frontend', 'dist');

const app = express();
app.use(cors());
app.use(express.json());

// ---- REST API ----
app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', database: isConnected() ? 'connected' : 'disconnected' });
});
app.use('/api', requireDatabase);
app.use('/api/students', studentRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/enrollments', enrollmentRoutes);
app.use('/api', notFound);
app.use('/api', errorHandler);

// ---- Vue production build ----
if (fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
    app.use(express.static(DIST_DIR));
    // History-mode fallback: any non-API GET returns index.html so refreshing a routed page works.
    app.get('/{*splat}', (req, res) => {
        // Requests for missing files (e.g. /assets/x.js) get a real 404 instead of the HTML page.
        if (path.extname(req.path)) return res.status(404).type('text').send('Not found');
        res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
} else {
    app.get('/', (_req, res) => {
        res.status(503).type('text').send('Frontend build not found. Run "npm run build" from the project root, then restart the server.');
    });
}

app.use(errorHandler);

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

connectWithRetry(MONGODB_URI);
