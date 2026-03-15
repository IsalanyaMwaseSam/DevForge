const { poolPromise, sql } = require('../config/db');
const fs = require('fs/promises');
const path = require('path');
const os = require('os');
const simpleGit = require('simple-git');

// Helper to get local path and settings for a project
const getLocalPathAndSettings = async (projectId, userId) => {
  const pool = await poolPromise;
  
  // Verify access
  const projCheck = await pool.request()
    .input('projectId', sql.Int, projectId)
    .input('userId', sql.Int, userId)
    .query('SELECT * FROM Projects WHERE ProjectId = @projectId AND OwnerId = @userId');
    
  if (projCheck.recordset.length === 0) throw new Error('Unauthorized');

  // Fetch settings
  const settings = await pool.request()
    .input('projectId', sql.Int, projectId)
    .query('SELECT * FROM ProjectSettings WHERE ProjectId = @projectId');

  if (settings.recordset.length === 0 || !settings.recordset[0].LocalRepoPath) {
    throw new Error('Local Repository Path not configured in Project Settings.');
  }

  return { 
    path: settings.recordset[0].LocalRepoPath,
    settings: settings.recordset[0]
  };
};

const getLocalRepoPath = async (projectId, userId) => {
  const data = await getLocalPathAndSettings(projectId, userId);
  return data.path;
};

const ensureGitignore = async (repoPath) => {
  const gitignorePath = path.join(repoPath, '.gitignore');
  try {
    await fs.access(gitignorePath);
  } catch (e) {
    const defaultIgnore = `node_modules/
.env
dist/
build/
.next/
out/
.vercel/
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
.DS_Store
`;
    await fs.writeFile(gitignorePath, defaultIgnore, 'utf-8');
  }
};

// --- FILE SYSTEM ENDPOINTS ---

const browseLocalDirectories = async (req, res) => {
    let reqPath = req.query.path;
    if (!reqPath) {
        reqPath = os.homedir();
    }
    
    // Normalize path
    reqPath = path.resolve(reqPath);
    
    try {
        const dirents = await fs.readdir(reqPath, { withFileTypes: true });
        
        const directories = dirents
            .filter(d => d.isDirectory() && !d.name.startsWith('$') && !d.name.toLowerCase().includes('config.msi'))
            .map(d => d.name)
            .sort((a, b) => a.localeCompare(b, undefined, {sensitivity: 'base'}));
            
        res.json({
            currentPath: reqPath,
            parentPath: path.dirname(reqPath),
            directories
        });
    } catch (err) {
        console.error('browseLocalDirectories Error:', err);
        // Return 200 with empty dirs on permission errors so UI doesn't break
        res.json({ currentPath: reqPath, parentPath: path.dirname(reqPath), directories: [], error: err.message });
    }
};

const getLocalTree = async (req, res) => {
  const { projectId } = req.params;
  const reqPath = req.query.path || '';
  
  try {
    const basePath = await getLocalRepoPath(projectId, req.user.id);
    const targetPath = path.join(basePath, reqPath);

    // Prevent directory traversal
    if (!targetPath.startsWith(basePath)) {
      return res.status(403).json({ message: 'Access denied: Directory traversal detected' });
    }

    const dirents = await fs.readdir(targetPath, { withFileTypes: true });
    
    // Ignore .git folder and node_modules for cleaner UI, but let other things through
    const filtered = dirents.filter(d => d.name !== '.git' && d.name !== 'node_modules');

    const items = await Promise.all(filtered.map(async (dirent) => {
      const itemPath = path.join(reqPath, dirent.name).replace(/\\/g, '/'); // Normalize slashes
      const isDir = dirent.isDirectory();
      
      let size = 0;
      if (!isDir) {
          try {
              const stats = await fs.stat(path.join(targetPath, dirent.name));
              size = stats.size;
          } catch (e) { }
      }

      return {
        name: dirent.name,
        path: itemPath,
        type: isDir ? 'directory' : 'file',
        size
      };
    }));

    // Sort: directories first
    items.sort((a, b) => {
      if (a.type === b.type) return a.name.localeCompare(b.name);
      return a.type === 'directory' ? -1 : 1;
    });

    res.json(items);
  } catch (err) {
    console.error('getLocalTree Error:', err);
    res.status(500).json({ message: err.message });
  }
};

const getLocalFile = async (req, res) => {
  const { projectId } = req.params;
  const { path: reqPath } = req.query;

  try {
    const basePath = await getLocalRepoPath(projectId, req.user.id);
    const targetPath = path.join(basePath, reqPath);

    if (!targetPath.startsWith(basePath)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const content = await fs.readFile(targetPath, 'utf-8');
    res.json({ content });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const saveLocalFile = async (req, res) => {
    const { projectId } = req.params;
    const { path: reqPath, content } = req.body;
  
    try {
      const basePath = await getLocalRepoPath(projectId, req.user.id);
      const targetPath = path.join(basePath, reqPath);
  
      if (!targetPath.startsWith(basePath)) {
        return res.status(403).json({ message: 'Access denied' });
      }
  
      await fs.writeFile(targetPath, content, 'utf-8');
      res.json({ message: 'File saved successfully' });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  };

// --- GIT ENDPOINTS ---

const getGitStatus = async (req, res) => {
    const { projectId } = req.params;
    try {
        const basePath = await getLocalRepoPath(projectId, req.user.id);
        const git = simpleGit(basePath);

        const status = await git.status();
        
        // Format for frontend
        const changes = status.files.map(f => ({
            path: f.path,
            index: f.index,
            working_dir: f.working_dir
        }));

        res.json({
            isRepo: true,
            currentBranch: status.current,
            tracking: status.tracking,
            changes,
            isClean: status.isClean()
        });
    } catch (err) {
        if (err.message.includes('not a git repository')) {
            return res.json({ isRepo: false });
        }
        console.error('getGitStatus Error:', err);
        res.status(500).json({ message: err.message });
    }
};

const initializeGitRepo = async (req, res) => {
    const { projectId } = req.params;
    const { repoUrl } = req.body;
    try {
        const { path: basePath, settings } = await getLocalPathAndSettings(projectId, req.user.id);
        const git = simpleGit(basePath);
        
        await git.init();
        await ensureGitignore(basePath);
        
        if (repoUrl) {
            let authenticatedUrl = repoUrl;
            // Inject token for authentication - handle existing tokens or user segments
            if (repoUrl.includes('github.com') && settings.GithubToken) {
              authenticatedUrl = repoUrl.replace(/^https:\/\/([^@]+@)?/, `https://${settings.GithubToken}@`);
            } else if (repoUrl.includes('gitlab.com') && settings.GitlabToken) {
              authenticatedUrl = repoUrl.replace(/^https:\/\/([^@]+@)?/, `https://oauth2:${settings.GitlabToken}@`);
            }

            // Check if origin already exists
            const remotes = await git.getRemotes(true);
            const hasOrigin = remotes.some(r => r.name === 'origin');
            
            if (!hasOrigin) {
                await git.addRemote('origin', authenticatedUrl);
            } else {
                // Update existing origin just in case
                await git.removeRemote('origin');
                await git.addRemote('origin', authenticatedUrl);
            }
        }
        res.json({ message: 'Git repository initialized successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const executeGitCommit = async (req, res) => {
    const { projectId } = req.params;
    const { message, files } = req.body;

    if (!message) return res.status(400).json({ message: 'Commit message is required' });

    try {
        const basePath = await getLocalRepoPath(projectId, req.user.id);
        const git = simpleGit(basePath);

        // Standard flow: Add specified files (or all if omitted), then commit
        if (files && files.length > 0) {
             await git.add(files);
        } else {
             // Default to adding everything
             await git.add('.');
        }

        const commitResult = await git.commit(message);
        res.json({ message: 'Commit successful', details: commitResult });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const executeGitPush = async (req, res) => {
    const { projectId } = req.params;
    try {
        const { path: basePath, settings } = await getLocalPathAndSettings(projectId, req.user.id);
        const git = simpleGit(basePath);
        
        // Ensure .gitignore exists before any push/add cycle if user manually added git
        await ensureGitignore(basePath);

        const status = await git.status();
        const branch = status.current;

        // Verify remote URL has token or inject it if missing
        const remotes = await git.getRemotes(true);
        const origin = remotes.find(r => r.name === 'origin');
        
        if (origin) {
            let url = origin.refs.push;
            let authenticatedUrl = url;

            if (url.includes('github.com') && settings.GithubToken) {
                authenticatedUrl = url.replace(/^https:\/\/([^@]+@)?/, `https://${settings.GithubToken}@`);
            } else if (url.includes('gitlab.com') && settings.GitlabToken) {
                authenticatedUrl = url.replace(/^https:\/\/([^@]+@)?/, `https://oauth2:${settings.GitlabToken}@`);
            }

            if (authenticatedUrl !== url) {
                await git.removeRemote('origin');
                await git.addRemote('origin', authenticatedUrl);
            }
        }

        // Increase buffer for larger pushes (e.g. initial push)
        await git.addConfig('http.postBuffer', '524288000');

        await git.push('origin', branch, { '--set-upstream': null });
        res.json({ message: `Successfully pushed to origin/${branch}` });
    } catch (err) {
        console.error('executeGitPush Error:', err);
        res.status(500).json({ message: err.message });
    }
};


module.exports = {
  browseLocalDirectories,
  getLocalTree,
  getLocalFile,
  saveLocalFile,
  getGitStatus,
  initializeGitRepo,
  executeGitCommit,
  executeGitPush
};
