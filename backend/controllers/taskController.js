const { poolPromise, sql } = require('../config/db');

const createTask = async (req, res) => {
  const { 
    projectId, title, description, status, priority, assigneeId, 
    estimatedHours, dueDate, storyPoints, epic, bugLabel, phase, milestone 
  } = req.body;

  try {
    const pool = await poolPromise;
    await pool.request()
      .input('projectId', sql.Int, projectId)
      .input('title', sql.NVarChar, title)
      .input('description', sql.NVarChar, description)
      .input('status', sql.NVarChar, status || 'To Do')
      .input('priority', sql.NVarChar, priority || 'Medium')
      .input('assigneeId', sql.Int, assigneeId)
      .input('estimatedHours', sql.Decimal(10, 2), estimatedHours)
      .input('dueDate', sql.DateTime, dueDate)
      .input('storyPoints', sql.Int, storyPoints)
      .input('epic', sql.NVarChar, epic)
      .input('bugLabel', sql.Bit, bugLabel || 0)
      .input('phase', sql.NVarChar, phase)
      .input('milestone', sql.Bit, milestone || 0)
      .query(`
        INSERT INTO Tasks (
          ProjectId, Title, Description, Status, Priority, AssigneeId, 
          EstimatedHours, DueDate, StoryPoints, Epic, BugLabel, Phase, Milestone
        ) VALUES (
          @projectId, @title, @description, @status, @priority, @assigneeId, 
          @estimatedHours, @dueDate, @storyPoints, @epic, @bugLabel, @phase, @milestone
        )
      `);

    const io = req.app.get('io');
    io.to(`project-${projectId}`).emit('task-created', { projectId, title });

    res.status(201).json({ message: 'Task created successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getTasksByProject = async (req, res) => {
  const { projectId } = req.params;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('projectId', sql.Int, projectId)
      .query('SELECT * FROM Tasks WHERE ProjectId = @projectId ORDER BY CreatedAt DESC');
    
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateTaskStatus = async (req, res) => {
  const { taskId } = req.params;
  const { status } = req.body;
  try {
    const pool = await poolPromise;
    await pool.request()
      .input('taskId', sql.Int, taskId)
      .input('status', sql.NVarChar, status)
      .query('UPDATE Tasks SET Status = @status WHERE TaskId = @taskId');
    
    // We'd need the projectId to emit to the right room. 
    // For simplicity, let's just fetch it or emit to all if not specified.
    // Ideally, we'd have the projectId in the request or query it.
    const result = await pool.request().input('taskId', sql.Int, taskId).query('SELECT ProjectId FROM Tasks WHERE TaskId = @taskId');
    const projectId = result.recordset[0]?.ProjectId;

    const io = req.app.get('io');
    io.to(`project-${projectId}`).emit('task-status-updated', { taskId, status });

    res.json({ message: 'Task status updated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createTask, getTasksByProject, updateTaskStatus };
