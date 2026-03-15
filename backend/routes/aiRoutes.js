const express = require('express');
const router = express.Router();
const { analyzeRequirements } = require('../controllers/aiController');
const auth = require('../middleware/authMiddleware');

router.post('/analyze', auth, analyzeRequirements);

module.exports = router;
