const { poolPromise, sql } = require('../config/db');

const getFinancials = async (req, res) => {
  const { projectId } = req.params;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('projectId', sql.Int, projectId)
      .query('SELECT * FROM Financials WHERE ProjectId = @projectId');
    
    // If no financials record, return default or empty
    if (result.recordset.length === 0) {
      return res.json({ Budget: 0, HourlyRate: 0, Currency: 'USD' });
    }
    res.json(result.recordset[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateFinancials = async (req, res) => {
  const { projectId } = req.params;
  const { budget, hourlyRate, currency } = req.body;
  try {
    const pool = await poolPromise;
    // Check if exists
    const check = await pool.request()
      .input('projectId', sql.Int, projectId)
      .query('SELECT FinancialId FROM Financials WHERE ProjectId = @projectId');
    
    if (check.recordset.length > 0) {
      await pool.request()
        .input('projectId', sql.Int, projectId)
        .input('budget', sql.Decimal(18, 2), budget)
        .input('hourlyRate', sql.Decimal(18, 2), hourlyRate)
        .input('currency', sql.NVarChar, currency)
        .query('UPDATE Financials SET Budget = @budget, HourlyRate = @hourlyRate, Currency = @currency WHERE ProjectId = @projectId');
    } else {
      await pool.request()
        .input('projectId', sql.Int, projectId)
        .input('budget', sql.Decimal(18, 2), budget)
        .input('hourlyRate', sql.Decimal(18, 2), hourlyRate)
        .input('currency', sql.NVarChar, currency)
        .query('INSERT INTO Financials (ProjectId, Budget, HourlyRate, Currency) VALUES (@projectId, @budget, @hourlyRate, @currency)');
    }
    res.json({ message: 'Financials updated successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getProjectStats = async (req, res) => {
  const { projectId } = req.params;
  try {
    const pool = await poolPromise;
    
    // Total hours, billable hours, total tasks, completed tasks
    const statsQuery = `
      SELECT 
        (SELECT SUM(Hours) FROM TimeLogs tl JOIN Tasks t ON tl.TaskId = t.TaskId WHERE t.ProjectId = @projectId) as TotalHours,
        (SELECT SUM(Hours) FROM TimeLogs tl JOIN Tasks t ON tl.TaskId = t.TaskId WHERE t.ProjectId = @projectId AND tl.Billable = 1) as BillableHours,
        (SELECT COUNT(*) FROM Tasks WHERE ProjectId = @projectId) as TotalTasks,
        (SELECT COUNT(*) FROM Tasks WHERE ProjectId = @projectId AND Status = 'Done') as CompletedTasks,
        (SELECT Budget FROM Financials WHERE ProjectId = @projectId) as Budget,
        (SELECT HourlyRate FROM Financials WHERE ProjectId = @projectId) as HourlyRate
    `;
    
    const result = await pool.request()
      .input('projectId', sql.Int, projectId)
      .query(statsQuery);
    
    const stats = result.recordset[0];
    const billableAmount = (stats.BillableHours || 0) * (stats.HourlyRate || 0);
    const profitability = (stats.Budget || 0) - billableAmount;

    res.json({
      ...stats,
      BillableAmount: billableAmount,
      Profitability: profitability
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const createInvoice = async (req, res) => {
  const { projectId, amount, dueDate, milestoneDescription } = req.body;
  try {
    const pool = await poolPromise;
    await pool.request()
      .input('projectId', sql.Int, projectId)
      .input('amount', sql.Decimal(18, 2), amount)
      .input('dueDate', sql.DateTime, dueDate)
      .input('milestoneDescription', sql.NVarChar, milestoneDescription)
      .query('INSERT INTO Invoices (ProjectId, Amount, DueDate, MilestoneDescription) VALUES (@projectId, @amount, @dueDate, @milestoneDescription)');
    
    res.status(201).json({ message: 'Invoice generated successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getInvoices = async (req, res) => {
  const { projectId } = req.params;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('projectId', sql.Int, projectId)
      .query('SELECT * FROM Invoices WHERE ProjectId = @projectId ORDER BY CreatedAt DESC');
    
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getFinancials, updateFinancials, getProjectStats, createInvoice, getInvoices };
