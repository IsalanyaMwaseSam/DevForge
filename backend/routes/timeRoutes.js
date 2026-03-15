const express = require('express');
const router = express.Router();
const { logTime, getTimeLogs } = require('../controllers/timeController');
const auth = require('../middleware/authMiddleware');

router.post('/', auth, logTime);
router.get('/:taskId', auth, getTimeLogs);

module.exports = router;
