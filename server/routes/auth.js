const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { protect } = require('../middleware/auth');

// Strict rate limiter for admin login to prevent brute force
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: process.env.NODE_ENV === 'test' ? 1000 : 5, // 5 attempts in prod/dev
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many login attempts. Please try again after 15 minutes.' },
});

// SEC-03: Strict validation & sanitization on admin login credentials
const loginValidation = [
    body('email')
        .isString()
        .withMessage('Email must be a string')
        .trim()
        .isEmail()
        .normalizeEmail()
        .withMessage('Please provide a valid email address'),
    body('password')
        .isString()
        .withMessage('Password must be a string')
        .isLength({ min: 6, max: 128 })
        .withMessage('Password must be between 6 and 128 characters'),
];

// POST /api/auth/login - Public: admin login
router.post('/login', loginLimiter, loginValidation, (req, res, next) => authController.login(req, res, next));

// GET /api/auth/me - Protected: get current authenticated user
router.get('/me', protect, (req, res, next) => authController.getMe(req, res, next));

// POST /api/auth/logout - Public: logout and clear cookie
router.post('/logout', (req, res, next) => authController.logout(req, res, next));

module.exports = router;
