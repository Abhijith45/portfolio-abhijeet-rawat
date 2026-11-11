const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const morganMiddleware = require('./middleware/morganLogger');
const errorHandler = require('./middleware/errorHandler');

const reviewRoutes = require('./routes/reviews');
const authRoutes = require('./routes/auth');
const projectRoutes = require('./routes/projects');
const technologyRoutes = require('./routes/technologies');
const queryRoutes = require('./routes/queries');
const resumeRoutes = require('./routes/resume');
const experienceRoutes = require('./routes/experiences');
const userRoutes = require('./routes/user');
const adminRoutes = require('./routes/admin');

const app = express();

// HTTP Request Logger
if (process.env.NODE_ENV !== 'test') {
    app.use(morganMiddleware);
}

// Security headers with Cross-Origin Resource Policy configured for decoupled frontend/backend
app.use(
    helmet({
        crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
);

// Cookie parser
app.use(cookieParser());

// CORS configuration with dynamic Netlify preview & custom domain support
const allowedOrigins = [
    process.env.CLIENT_URL,
    'http://localhost:5173',
    'http://localhost:3000',
    'https://abhijeet-rawat-portfolio.netlify.app',
].filter(Boolean);

app.use(
    cors({
        origin: function (origin, callback) {
            // Allow server-to-server, mobile or postman requests without origin header
            if (!origin) return callback(null, true);
            if (
                allowedOrigins.includes(origin) ||
                /^https:\/\/.*--abhijeet-rawat-portfolio\.netlify\.app$/.test(origin)
            ) {
                return callback(null, true);
            }
            // Disallow untrusted origins (SEC-01: Never reflect unverified origins)
            return callback(null, false);
        },
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
        exposedHeaders: ['x-cache-version', 'x-server-cache', 'set-cookie'],
    })
);

// SEC-05: Restrict JSON and urlencoded body parser to 2MB (prevents payload flooding DoS)
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// SEC-04: General API Rate Limiter (300 requests per 15 min window, relaxed in test)
const globalApiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: process.env.NODE_ENV === 'test' ? 10000 : 300,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many requests. Please try again after 15 minutes.' },
});
app.use('/api', globalApiLimiter);

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/technologies', technologyRoutes);
app.use('/api/queries', queryRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/experiences', experienceRoutes);
app.use('/api/user', userRoutes);
app.use('/api/admin', adminRoutes);

// Health check endpoints (O(1) memory-only, zero DB query, strictly uncached)
const healthLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: process.env.NODE_ENV === 'test' ? 1000 : 60,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many health check requests.' },
});

const healthHandler = (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.status(200).json({
        status: 'ok',
        uptime: Math.floor(process.uptime()),
        timestamp: new Date().toISOString(),
    });
};

app.get('/healthz', healthLimiter, healthHandler);
app.get('/health', healthLimiter, healthHandler);

// Centralized Global Error Handler Middleware
app.use(errorHandler);

module.exports = app;
