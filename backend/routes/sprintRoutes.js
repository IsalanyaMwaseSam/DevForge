const express = require('express');
const router = express.Router();
const { createSprint, getSprints, updateSprintStatus } = require('../controllers/sprintController');
const auth = require('../middleware/authMiddleware');

router.post('/', auth, createSprint);
router.get('/:projectId', auth, getSprints);
router.patch('/:sprintId', auth, updateSprintStatus);

module.exports = router;
