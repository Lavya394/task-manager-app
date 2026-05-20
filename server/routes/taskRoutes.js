const express = require('express');
const taskController = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');
const { createTaskRules, updateTaskRules } = require('../validators/task');
const validate = require('../middleware/validate');

const router = express.Router();

// All task routes require authentication
router.use(protect);

router
  .route('/project/:projectId')
  .get(taskController.getTasksForProject)
  .post(createTaskRules, validate, taskController.createTask);

router
  .route('/:id')
  .patch(updateTaskRules, validate, taskController.updateTask)
  .delete(taskController.deleteTask);

module.exports = router;
