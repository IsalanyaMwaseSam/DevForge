const { poolPromise, sql } = require('../config/db');

// Helper to get token and repo details
const getRepoAuth = async (projectId, userId, repoId) => {
  const pool = await poolPromise;
  
  // Verify project access
  const projCheck = await pool.request()
    .input('projectId', sql.Int, projectId)
    .input('userId', sql.Int, userId)
    .query('SELECT * FROM Projects WHERE ProjectId = @projectId AND OwnerId = @userId');
    
  if (projCheck.recordset.length === 0) throw new Error('Unauthorized');

  // Fetch token
  const settings = await pool.request()
    .input('projectId', sql.Int, projectId)
    .query('SELECT GithubToken, GitlabToken FROM ProjectSettings WHERE ProjectId = @projectId');

  if (settings.recordset.length === 0) throw new Error('Tokens not configured');

  const tokens = settings.recordset[0];

  // Fetch Repo
  const repoQuery = await pool.request()
    .input('repoId', sql.Int, repoId)
    .input('projectId', sql.Int, projectId)
    .query('SELECT * FROM RepoIntegrations WHERE RepoId = @repoId AND ProjectId = @projectId');

  if (repoQuery.recordset.length === 0) throw new Error('Repository not found');

  const repo = repoQuery.recordset[0];
  const token = repo.Platform === 'GitHub' ? tokens.GithubToken : tokens.GitlabToken;
  
  if (!token) throw new Error(`${repo.Platform} token missing in Settings`);

  // Extract owner/repo or namespace/project from the URL
  let repoPath = '';
  if (repo.Platform === 'GitHub') {
    const match = repo.RepoUrl.match(/github\.com\/([^\/]+\/[^\/]+)/);
    if (!match) throw new Error('Invalid GitHub URL');
    repoPath = match[1].replace('.git', '');
  } else {
    const match = repo.RepoUrl.match(/gitlab\.com\/([^\/]+\/[^\/]+)/);
    if (!match) throw new Error('Invalid GitLab URL');
    repoPath = encodeURIComponent(match[1].replace('.git', ''));
  }

  return { platform: repo.Platform, token, repoPath };
};

const getAvailableRepos = async (req, res) => {
  const { projectId } = req.params;
  const { provider } = req.query; // 'GitHub' or 'GitLab'

  try {
    const pool = await poolPromise;
    const projCheck = await pool.request()
      .input('projectId', sql.Int, projectId)
      .input('userId', sql.Int, req.user.id)
      .query('SELECT * FROM Projects WHERE ProjectId = @projectId AND OwnerId = @userId');
    if (projCheck.recordset.length === 0) return res.status(403).json({ message: 'Unauthorized' });

    const settings = await pool.request()
      .input('projectId', sql.Int, projectId)
      .query('SELECT GithubToken, GitlabToken FROM ProjectSettings WHERE ProjectId = @projectId');
    if (settings.recordset.length === 0) return res.status(400).json({ message: 'Tokens not configured.' });

    const { GithubToken, GitlabToken } = settings.recordset[0];
    let repos = [];

    if (provider === 'GitHub') {
      if (!GithubToken) return res.status(400).json({ message: 'GitHub token missing.' });
      const response = await fetch('https://api.github.com/user/repos?sort=updated&per_page=100', {
        headers: {
          'Authorization': `Bearer ${GithubToken}`,
          'Accept': 'application/vnd.github.v3+json',
          'User-Agent': 'DevForge-PM'
        }
      });
      if (!response.ok) throw new Error('Failed to fetch from GitHub');
      const data = await response.json();
      repos = data.map(repo => ({ id: repo.id, name: repo.full_name, url: repo.html_url, private: repo.private }));
    } else if (provider === 'GitLab') {
      if (!GitlabToken) return res.status(400).json({ message: 'GitLab token missing.' });
      const response = await fetch('https://gitlab.com/api/v4/projects?membership=true&order_by=updated_at&per_page=100', {
        headers: { 'Authorization': `Bearer ${GitlabToken}` }
      });
      if (!response.ok) throw new Error('Failed to fetch from GitLab');
      const data = await response.json();
      repos = data.map(repo => ({ id: repo.id, name: repo.path_with_namespace, url: repo.web_url, private: repo.visibility === 'private' }));
    } else {
      return res.status(400).json({ message: 'Invalid provider' });
    }
    res.json(repos);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getRepositoryActivity = async (req, res) => {
  const { projectId, repoId } = req.params;
  try {
    const { platform, token, repoPath } = await getRepoAuth(projectId, req.user.id, repoId);
    let activity = [];

    if (platform === 'GitHub') {
      // Fetch Commits
      const commitsRes = await fetch(`https://api.github.com/repos/${repoPath}/commits?per_page=15`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/vnd.github.v3+json', 'User-Agent': 'DevForge-PM' }
      });
      if (commitsRes.ok) {
        const commits = await commitsRes.json();
        activity = commits.map(c => ({
          id: c.sha,
          type: 'Commit',
          message: c.commit.message,
          author: c.commit.author.name,
          reference: c.sha.substring(0, 7),
          url: c.html_url,
          timestamp: c.commit.author.date
        }));
      }
    } else {
      // GitLab Commits
      const commitsRes = await fetch(`https://gitlab.com/api/v4/projects/${repoPath}/repository/commits?per_page=15`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (commitsRes.ok) {
        const commits = await commitsRes.json();
        activity = commits.map(c => ({
          id: c.id,
          type: 'Commit',
          message: c.title,
          author: c.author_name,
          reference: c.short_id,
          url: c.web_url,
          timestamp: c.created_at
        }));
      }
    }
    
    res.json(activity);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getPipelineStatus = async (req, res) => {
  const { projectId, repoId } = req.params;
  try {
    const { platform, token, repoPath } = await getRepoAuth(projectId, req.user.id, repoId);
    
    if (platform === 'GitHub') {
      const runsRes = await fetch(`https://api.github.com/repos/${repoPath}/actions/runs?per_page=1`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/vnd.github.v3+json', 'User-Agent': 'DevForge-PM' }
      });
      if (runsRes.ok) {
        const data = await runsRes.json();
        if (data.workflow_runs.length > 0) {
          const run = data.workflow_runs[0];
          return res.json({
            status: run.status,
            conclusion: run.conclusion,
            branch: run.head_branch,
            url: run.html_url,
            updatedAt: run.updated_at
          });
        }
      }
    } else {
      const pipesRes = await fetch(`https://gitlab.com/api/v4/projects/${repoPath}/pipelines?per_page=1`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (pipesRes.ok) {
        const data = await pipesRes.json();
        if (data.length > 0) {
          const run = data[0];
          return res.json({
            status: run.status,
            conclusion: run.status === 'success' ? 'success' : 'failure',
            branch: run.ref,
            url: run.web_url,
            updatedAt: run.updated_at
          });
        }
      }
    }
    res.json(null);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getRepositoryTree = async (req, res) => {
  const { projectId, repoId } = req.params;
  const path = req.query.path || '';
  try {
    const { platform, token, repoPath } = await getRepoAuth(projectId, req.user.id, repoId);
    let items = [];

    if (platform === 'GitHub') {
      const url = path ? `https://api.github.com/repos/${repoPath}/contents/${path}` : `https://api.github.com/repos/${repoPath}/contents`;
      const treeRes = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/vnd.github.v3+json', 'User-Agent': 'DevForge-PM' }
      });
      if (treeRes.ok) {
        const data = await treeRes.json();
        const files = Array.isArray(data) ? data : [data];
        items = files.map(f => ({
          name: f.name,
          path: f.path,
          type: f.type === 'dir' ? 'directory' : 'file',
          size: f.size
        }));
      }
    } else {
      const url = `https://gitlab.com/api/v4/projects/${repoPath}/repository/tree?path=${path}`;
      const treeRes = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (treeRes.ok) {
        const data = await treeRes.json();
        items = data.map(f => ({
          name: f.name,
          path: f.path,
          type: f.type === 'tree' ? 'directory' : 'file'
        }));
      }
    }
    
    // Sort directories first
    items.sort((a, b) => {
      if (a.type === b.type) return a.name.localeCompare(b.name);
      return a.type === 'directory' ? -1 : 1;
    });

    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getFileContent = async (req, res) => {
  const { projectId, repoId } = req.params;
  const { path } = req.query;
  try {
    const { platform, token, repoPath } = await getRepoAuth(projectId, req.user.id, repoId);

    if (platform === 'GitHub') {
      const fileRes = await fetch(`https://api.github.com/repos/${repoPath}/contents/${path}`, {
        headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/vnd.github.v3+json', 'User-Agent': 'DevForge-PM' }
      });
      if (fileRes.ok) {
        const data = await fileRes.json();
        const content = Buffer.from(data.content, 'base64').toString('utf-8');
        return res.json({ content });
      }
    } else {
      const encodedFilePath = encodeURIComponent(path);
      const fileRes = await fetch(`https://gitlab.com/api/v4/projects/${repoPath}/repository/files/${encodedFilePath}?ref=main`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (fileRes.ok) {
        const data = await fileRes.json();
        const content = Buffer.from(data.content, 'base64').toString('utf-8');
        return res.json({ content });
      }
    }
    res.status(404).json({ message: 'File not found' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getAvailableRepos, getRepositoryActivity, getPipelineStatus, getRepositoryTree, getFileContent };
