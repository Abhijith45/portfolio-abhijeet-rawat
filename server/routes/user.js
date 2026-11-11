const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const userController = require('../controllers/userController');
const { protect } = require('../middleware/auth');

const profileValidation = [
    body('name')
        .optional()
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage('Name must be between 2 and 100 characters'),
    body('email')
        .optional()
        .trim()
        .isEmail()
        .withMessage('Please provide a valid email address'),
];

// GET /api/user/profile - Public: get profile & social link details
router.get('/profile', (req, res, next) => userController.getProfile(req, res, next));

// PUT /api/user/profile - Admin: update profile & social links
router.put('/profile', protect, profileValidation, (req, res, next) => userController.updateProfile(req, res, next));

module.exports = router;
