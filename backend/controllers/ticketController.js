const { poolPromise, sql } = require('../config/db');

const createTicket = async (req, res) => {
  const { projectId, title, description, priority } = req.body;
  const creatorId = req.user.id;

  try {
    const pool = await poolPromise;
    await pool.request()
      .input('projectId', sql.Int, projectId)
      .input('creatorId', sql.Int, creatorId)
      .input('title', sql.NVarChar, title)
      .input('description', sql.NVarChar, description)
      .input('priority', sql.NVarChar, priority || 'Medium')
      .query('INSERT INTO Tickets (ProjectId, CreatorId, Title, Description, Priority) VALUES (@projectId, @creatorId, @title, @description, @priority)');

    res.status(201).json({ message: 'Ticket created successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getTicketsByProject = async (req, res) => {
  const { projectId } = req.params;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('projectId', sql.Int, projectId)
      .query('SELECT t.*, u.FullName as CreatorName FROM Tickets t JOIN Users u ON t.CreatorId = u.UserId WHERE t.ProjectId = @projectId ORDER BY t.CreatedAt DESC');
    
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createTicket, getTicketsByProject };
