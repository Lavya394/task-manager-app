const { body } = require('express-validator');

exports.createProjectRules = [
  body('title')
    .trim()
    .notEmpty().withMessage('Project title is required')
    .isLength({ max: 100 }).withMessage('Project title cannot exceed 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters')
];

exports.addMemberRules = [
  body('email')
    .trim()
    .notEmpty().withMessage('User email is required')
    .isEmail().withMessage('Please provide a valid email address')
    .normalizeEmail()
];
