const { body } = require('express-validator');

exports.createTaskRules = [
  body('title')
    .trim()
    .notEmpty().withMessage('Task title is required')
    .isLength({ max: 150 }).withMessage('Task title cannot exceed 150 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Description cannot exceed 1000 characters'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high']).withMessage('Priority must be low, medium, or high'),
  body('status')
    .optional()
    .isIn(['to-do', 'in-progress', 'done']).withMessage('Status must be to-do, in-progress, or done'),
  body('dueDate')
    .optional({ checkFalsy: true })
    .isISO8601().withMessage('Please provide a valid due date (ISO 8601 format)'),
  body('assignedTo')
    .optional({ checkFalsy: true })
    .isMongoId().withMessage('Assigned user must be a valid Mongo ID')
];

exports.updateTaskRules = [
  body('title')
    .optional()
    .trim()
    .isLength({ max: 150 }).withMessage('Task title cannot exceed 150 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Description cannot exceed 1000 characters'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high']).withMessage('Priority must be low, medium, or high'),
  body('status')
    .optional()
    .isIn(['to-do', 'in-progress', 'done']).withMessage('Status must be to-do, in-progress, or done'),
  body('dueDate')
    .optional({ checkFalsy: true })
    .isISO8601().withMessage('Please provide a valid due date (ISO 8601 format)'),
  body('assignedTo')
    .optional({ nullable: true })
    .custom((value) => {
      if (value === null || value === '' || require('mongoose').Types.ObjectId.isValid(value)) {
        return true;
      }
      throw new Error('Assigned user must be a valid Mongo ID or empty');
    })
];
