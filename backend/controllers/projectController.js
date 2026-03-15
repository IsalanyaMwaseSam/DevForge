const { poolPromise, sql } = require('../config/db');

const createProject = async (req, res) => {
  const { name, description, projectTypeId } = req.body;
  const ownerId = req.user.id;

  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('name', sql.NVarChar, name)
      .input('description', sql.NVarChar, description)
      .input('projectTypeId', sql.Int, projectTypeId)
      .input('ownerId', sql.Int, ownerId)
      .query('INSERT INTO Projects (Name, Description, ProjectTypeId, OwnerId) OUTPUT INSERTED.ProjectId VALUES (@name, @description, @projectTypeId, @ownerId)');

    res.status(201).json({ projectId: result.recordset[0].ProjectId, message: 'Project created successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getProjects = async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('userId', sql.Int, req.user.id)
      .query('SELECT p.*, pt.TypeName FROM Projects p JOIN ProjectTypes pt ON p.ProjectTypeId = pt.TypeId WHERE p.OwnerId = @userId');
    
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getProjectSettings = async (req, res) => {
  const { projectId } = req.params;
  try {
    const pool = await poolPromise;
    // Check if user has access to this project
    const projCheck = await pool.request()
      .input('projectId', sql.Int, projectId)
      .input('userId', sql.Int, req.user.id)
      .query('SELECT * FROM Projects WHERE ProjectId = @projectId AND OwnerId = @userId');
      
    if (projCheck.recordset.length === 0) return res.status(403).json({ message: 'Unauthorized' });

    // Get settings or return defaults if none exist
    const result = await pool.request()
      .input('projectId', sql.Int, projectId)
      .query('SELECT * FROM ProjectSettings WHERE ProjectId = @projectId');
    
    if (result.recordset.length > 0) {
      res.json(result.recordset[0]);
    } else {
      res.json({
        AiEngine: 'local',
        LifecycleModel: 'agile',
        GithubToken: '',
        GitlabToken: '',
        AutoAssign: true,
        Notifications: true,
        LocalRepoPath: ''
      });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateProjectSettings = async (req, res) => {
  const { projectId } = req.params;
  const { aiEngine, lifecycleModel, githubToken, gitlabToken, autoAssign, notifications, localRepoPath } = req.body;
  try {
    const pool = await poolPromise;
    const projCheck = await pool.request()
      .input('projectId', sql.Int, projectId)
      .input('userId', sql.Int, req.user.id)
      .query('SELECT * FROM Projects WHERE ProjectId = @projectId AND OwnerId = @userId');
      
    if (projCheck.recordset.length === 0) return res.status(403).json({ message: 'Unauthorized' });

    // Upsert pattern
    const existing = await pool.request()
      .input('projectId', sql.Int, projectId)
      .query('SELECT * FROM ProjectSettings WHERE ProjectId = @projectId');

    if (existing.recordset.length > 0) {
      await pool.request()
        .input('projectId', sql.Int, projectId)
        .input('aiEngine', sql.NVarChar, aiEngine)
        .input('lifecycleModel', sql.NVarChar, lifecycleModel)
        .input('githubToken', sql.NVarChar, githubToken)
        .input('gitlabToken', sql.NVarChar, gitlabToken)
        .input('autoAssign', sql.Bit, autoAssign ? 1 : 0)
        .input('notifications', sql.Bit, notifications ? 1 : 0)
        .input('localRepoPath', sql.NVarChar, localRepoPath)
        .query(`
          UPDATE ProjectSettings SET 
            AiEngine = @aiEngine, LifecycleModel = @lifecycleModel,
            GithubToken = @githubToken, GitlabToken = @gitlabToken,
            AutoAssign = @autoAssign, Notifications = @notifications,
            LocalRepoPath = @localRepoPath
          WHERE ProjectId = @projectId
        `);
    } else {
      await pool.request()
        .input('projectId', sql.Int, projectId)
        .input('aiEngine', sql.NVarChar, aiEngine || 'local')
        .input('lifecycleModel', sql.NVarChar, lifecycleModel || 'agile')
        .input('githubToken', sql.NVarChar, githubToken || '')
        .input('gitlabToken', sql.NVarChar, gitlabToken || '')
        .input('autoAssign', sql.Bit, autoAssign !== false ? 1 : 0)
        .input('notifications', sql.Bit, notifications !== false ? 1 : 0)
        .input('localRepoPath', sql.NVarChar, localRepoPath || '')
        .query(`
          INSERT INTO ProjectSettings (ProjectId, AiEngine, LifecycleModel, GithubToken, GitlabToken, AutoAssign, Notifications, LocalRepoPath)
          VALUES (@projectId, @aiEngine, @lifecycleModel, @githubToken, @gitlabToken, @autoAssign, @notifications, @localRepoPath)
        `);
    }

    res.json({ message: 'Settings updated successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createProject, getProjects, getProjectSettings, updateProjectSettings };
