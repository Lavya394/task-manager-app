const express = require('express');
const projectController = require('../controllers/projectController');
const { protect } = require('../middleware/authMiddleware');
const { createProjectRules, addMemberRules } = require('../validators/project');
const validate = require('../middleware/validate');

const router = express.Router();

// All project routes are protected (require authentication)
router.use(protect);

router
  .route('/')
  .get(projectController.getAllProjects)
  .post(createProjectRules, validate, projectController.createProject);

router.route('/:id').get(projectController.getProject);

router.post('/:id/members', addMemberRules, validate, projectController.addMember);
router.delete('/:id/members/:memberId', projectController.removeMember);

module.exports = router;
