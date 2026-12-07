const cors = require('cors');
const fs = require('fs');
const path = require('path');

const IS_DEVELOP = (process.env.NODE_ENV || '').trim().toLowerCase() === 'develop';

const express = require('express');
const { default: rateLimit, ipKeyGenerator } = require('express-rate-limit');
const { slowDown } = require('express-slow-down');
const morgan = require('morgan');
const { sequelize } = require('./utils/db');
const { BLOCKED_USER_AGENTS } = require('./utils/constants');
const app = express();
app.set('trust proxy', 1);
app.use(cors());
app.use(express.json({ limit: '256kb' }));

const accessLogStream = fs.createWriteStream(path.join(__dirname, 'access.log'), { flags: 'a' });
app.use(morgan('combined', { stream: accessLogStream }));

if (IS_DEVELOP) {
    app.set('json spaces', 2);
}

const keyGenerator = (req) => req.ip || ipKeyGenerator(req);

const makeThrottle = ({ freePerMinute, stepMs, maxDelayMs }) => slowDown({
    windowMs: 60 * 1000,
    delayAfter: freePerMinute,
    delayMs: (used) => (used - freePerMinute) * stepMs,
    maxDelayMs,
    skip: () => IS_DEVELOP,
    keyGenerator,
});

const apiThrottle = makeThrottle({ freePerMinute: 60, stepMs: 100, maxDelayMs: 2000 });
const assetThrottle = makeThrottle({ freePerMinute: 300, stepMs: 20, maxDelayMs: 1000 });

const floodLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 600,
    skip: () => IS_DEVELOP,
    keyGenerator,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        res.status(429).json({ error: 'Too many requests. Please slow down.' });
    },
});

app.use((req, res, next) => {
    const ua = (req.get('user-agent') || '').toLowerCase();
    if (ua && BLOCKED_USER_AGENTS.some(bot => ua.includes(bot))) {
        res.set('Cache-Control', 'no-store');
        return res.status(403).json({ error: 'Automated access by this client is not allowed.' });
    }
    next();
});
app.use(floodLimiter);


app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'public, max-age=300');
    next();
});

fs.readdirSync(path.resolve(__dirname, 'routes')).forEach(file => {
    if (file.endsWith('.js')) {
        const handler_file = require(path.join(__dirname, 'routes', file));
        app.use(`/api${handler_file.base_route}`, apiThrottle, handler_file.handler());
    }
});

app.use('/assets', assetThrottle, express.static(path.join(__dirname, 'assets'), { maxAge: '7d' }));
app.use(express.static(path.join(__dirname, 'public'), { maxAge: '1d' }));

app.use((req, res) => {
    res.set('Cache-Control', 'no-store');
    res.status(404).json({
        error: "Route not found",
        at: new Date().toISOString(),
        method: req.method,
        hostname: req.hostname,
        path: req.originalUrl,
        query: req.query
    });
});

app.use((err, req, res, next) => {
    console.error(`[Error Handler] ${err.stack}`);
    res.set('Cache-Control', 'no-store');
    res.status(err.status || 500).json({ error: IS_DEVELOP ? err.message : 'An unexpected server error occurred.' });
});

const PORT = 3000;

const server = app.listen(PORT, () => {
    console.log(`Server Started at http://localhost:${PORT}`);
    console.log(IS_DEVELOP ? 'Mode: develop (NODE_ENV=develop), throttling DISABLED' : `Mode: production (NODE_ENV=${process.env.NODE_ENV || 'unset'}), throttling enabled`);
});

process.on('SIGTERM', () => {
    console.log('SIGTERM signal received: closing server');
    server.close(async () => {
        console.log('HTTP server closed');

        try {
            await sequelize.close();
            console.log('Database connection closed.');
        } catch (err) {
            console.error('Error closing database:', err);
        }

        process.exit(0);
    })
});