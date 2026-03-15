const { poolPromise, sql } = require('../config/db');

const createSprint = async (req, res) => {
  const { projectId, name, startDate, endDate, goal } = req.body;
  try {
    const pool = await poolPromise;
    await pool.request()
      .input('projectId', sql.Int, projectId)
      .input('name', sql.NVarChar, name)
      .input('startDate', sql.DateTime, startDate)
      .input('endDate', sql.DateTime, endDate)
      .input('goal', sql.NVarChar, goal)
      .query('INSERT INTO Sprints (ProjectId, Name, StartDate, EndDate, Goal) VALUES (@projectId, @name, @startDate, @endDate, @goal)');
    
    res.status(201).json({ message: 'Sprint created successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getSprints = async (req, res) => {
  const { projectId } = req.params;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('projectId', sql.Int, projectId)
      .query('SELECT * FROM Sprints WHERE ProjectId = @projectId ORDER BY StartDate DESC');
    
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateSprintStatus = async (req, res) => {
  const { sprintId } = req.params;
  const { status } = req.body;
  try {
    const pool = await poolPromise;
    await pool.request()
      .input('sprintId', sql.Int, sprintId)
      .input('status', sql.NVarChar, status)
      .query('UPDATE Sprints SET Status = @status WHERE SprintId = @sprintId');
    
    res.json({ message: 'Sprint status updated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createSprint, getSprints, updateSprintStatus };
