const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');

// Existing basic routes
router.route('/')
  .get(taskController.getTasks)
  .post(taskController.createTask);

// NEW ENDPOINT: Analytics Route (Isse :id se upar hi rakhna hai)
router.route('/analytics')
  .get(taskController.getAnalytics);

// Existing dynamic routes
router.route('/:id')
  .patch(taskController.updateTask)
  .delete(taskController.deleteTask);

module.exports = router;