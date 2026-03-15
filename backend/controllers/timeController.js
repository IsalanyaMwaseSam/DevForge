const { poolPromise, sql } = require('../config/db');

const logTime = async (req, res) => {
  const { taskId, hours, description, billable } = req.body;
  const userId = req.user.id;

  try {
    const pool = await poolPromise;
    await pool.request()
      .input('taskId', sql.Int, taskId)
      .input('userId', sql.Int, userId)
      .input('hours', sql.Decimal(10, 2), hours)
      .input('description', sql.NVarChar, description)
      .input('billable', sql.Bit, billable)
      .query('INSERT INTO TimeLogs (TaskId, UserId, Hours, Description, Billable) VALUES (@taskId, @userId, @hours, @description, @billable)');

    // Update ActualHours in Tasks table
    await pool.request()
      .input('taskId', sql.Int, taskId)
      .query('UPDATE Tasks SET ActualHours = (SELECT SUM(Hours) FROM TimeLogs WHERE TaskId = @taskId) WHERE TaskId = @taskId');

    res.status(201).json({ message: 'Time logged successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getTimeLogs = async (req, res) => {
  const { taskId } = req.params;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('taskId', sql.Int, taskId)
      .query('SELECT tl.*, u.FullName FROM TimeLogs tl JOIN Users u ON tl.UserId = u.UserId WHERE tl.TaskId = @taskId ORDER BY tl.LogDate DESC');
    
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { logTime, getTimeLogs };
