const express = require('express');
const router = express.Router();
const { createProject, getProjects, getProjectSettings, updateProjectSettings } = require('../controllers/projectController');
const { getAvailableRepos, getRepositoryActivity, getPipelineStatus, getRepositoryTree, getFileContent } = require('../controllers/integrationController');
const { browseLocalDirectories, getLocalTree, getLocalFile, saveLocalFile, getGitStatus, initializeGitRepo, executeGitCommit, executeGitPush } = require('../controllers/localDevOpsController');
const auth = require('../middleware/authMiddleware');

router.post('/', auth, createProject);
router.get('/', auth, getProjects);
router.get('/:projectId/settings', auth, getProjectSettings);
router.put('/:projectId/settings', auth, updateProjectSettings);
router.get('/:projectId/integrations/repos', auth, getAvailableRepos);
router.get('/:projectId/integrations/repos/:repoId/activity', auth, getRepositoryActivity);
router.get('/:projectId/integrations/repos/:repoId/pipeline', auth, getPipelineStatus);
router.get('/:projectId/integrations/repos/:repoId/tree', auth, getRepositoryTree);
router.get('/:projectId/integrations/repos/:repoId/file', auth, getFileContent);

// Local DevOps & Web IDE
router.get('/:projectId/local/browse', auth, browseLocalDirectories);
router.get('/:projectId/local/tree', auth, getLocalTree);
router.get('/:projectId/local/file', auth, getLocalFile);
router.post('/:projectId/local/file', auth, saveLocalFile);
router.get('/:projectId/local/git/status', auth, getGitStatus);
router.post('/:projectId/local/git/init', auth, initializeGitRepo);
router.post('/:projectId/local/git/commit', auth, executeGitCommit);
router.post('/:projectId/local/git/push', auth, executeGitPush);

module.exports = router;
