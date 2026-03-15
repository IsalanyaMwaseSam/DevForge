const express = require('express');
const router = express.Router();
const { connectRepo, getRepos, getActivity } = require('../controllers/devopsController');
const auth = require('../middleware/authMiddleware');

router.post('/repos', auth, connectRepo);
router.get('/repos/:projectId', auth, getRepos);
router.get('/activity/:projectId', auth, getActivity);

module.exports = router;
