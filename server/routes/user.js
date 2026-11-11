const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const userController = require('../controllers/userController');
const { protect } = require('../middleware/auth');

const safeUrlValidator = (field, label) =>
    body(field)
        .optional({ checkFalsy: true })
        .trim()
        .custom((val) => {
            if (!val) return true;
            if (!/^https?:\/\/[^\s]+$/i.test(val)) {
                throw new Error(`${label} must be a valid URL starting with http:// or https://`);
            }
            return true;
        });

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
    safeUrlValidator('resumeURL', 'Resume URL'),
    safeUrlValidator('githubURL', 'GitHub URL'),
    safeUrlValidator('linkedInURL', 'LinkedIn URL'),
    safeUrlValidator('leetCodeURL', 'LeetCode URL'),
    safeUrlValidator('HackerRankURL', 'HackerRank URL'),
];

// GET /api/user/profile - Public: get profile & social link details
router.get('/profile', (req, res, next) => userController.getProfile(req, res, next));

// PUT /api/user/profile - Admin: update profile & social links
router.put('/profile', protect, profileValidation, (req, res, next) => userController.updateProfile(req, res, next));

module.exports = router;
