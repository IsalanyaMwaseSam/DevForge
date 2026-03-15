const { poolPromise, sql } = require('../config/db');

const connectRepo = async (req, res) => {
  const { projectId, platform, repoUrl, webhookSecret } = req.body;
  try {
    const pool = await poolPromise;
    await pool.request()
      .input('projectId', sql.Int, projectId)
      .input('platform', sql.NVarChar, platform)
      .input('repoUrl', sql.NVarChar, repoUrl)
      .input('webhookSecret', sql.NVarChar, webhookSecret)
      .query('INSERT INTO RepoIntegrations (ProjectId, Platform, RepoUrl, WebhookSecret) VALUES (@projectId, @platform, @repoUrl, @webhookSecret)');
    
    res.status(201).json({ message: 'Repository connected successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getRepos = async (req, res) => {
  const { projectId } = req.params;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('projectId', sql.Int, projectId)
      .query('SELECT * FROM RepoIntegrations WHERE ProjectId = @projectId');
    
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getActivity = async (req, res) => {
  const { projectId } = req.params;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('projectId', sql.Int, projectId)
      .query(`
        SELECT da.* FROM DevActivity da
        JOIN Tasks t ON da.TaskId = t.TaskId
        WHERE t.ProjectId = @projectId
        ORDER BY da.Timestamp DESC
      `);
    
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { connectRepo, getRepos, getActivity };
