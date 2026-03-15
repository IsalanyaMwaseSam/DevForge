const { poolPromise, sql } = require('../config/db');
const fs = require('fs');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');

const ensureFileUrlColumn = async () => {
  try {
    const pool = await poolPromise;
    await pool.request().query('ALTER TABLE Requirements ADD FileUrl NVARCHAR(MAX)');
  } catch (err) {
    // Column might already exist, ignore error
  }
};

const createRequirement = async (req, res) => {
  const { projectId, title, content, priority } = req.body;
  try {
    const pool = await poolPromise;
    await pool.request()
      .input('projectId', sql.Int, projectId)
      .input('title', sql.NVarChar, title)
      .input('content', sql.NVarChar, content)
      .input('priority', sql.NVarChar, priority || 'Medium')
      .query('INSERT INTO Requirements (ProjectId, Title, Content, Priority) VALUES (@projectId, @title, @content, @priority)');
    
    res.status(201).json({ message: 'Requirement created successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const uploadRequirementDoc = async (req, res) => {
  await ensureFileUrlColumn();
  try {
    const { projectId } = req.body;
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const filePath = req.file.path;
    const fileExt = req.file.originalname.split('.').pop().toLowerCase();
    const fileUrl = `/uploads/${req.file.filename}`;
    
    let extractedText = '';
    
    if (fileExt === 'pdf') {
      const dataBuffer = fs.readFileSync(filePath);
      const data = await pdfParse(dataBuffer);
      extractedText = data.text;
    } else if (fileExt === 'docx') {
      const result = await mammoth.extractRawText({ path: filePath });
      extractedText = result.value;
    } else if (fileExt === 'txt') {
      extractedText = fs.readFileSync(filePath, 'utf8');
    } else {
      extractedText = 'Uploaded file: ' + req.file.originalname;
    }

    const pool = await poolPromise;
    const result = await pool.request()
      .input('projectId', sql.Int, projectId)
      .input('title', sql.NVarChar, req.file.originalname)
      .input('content', sql.NVarChar, extractedText.substring(0, 4000) || 'No text extracted')
      .input('priority', sql.NVarChar, 'Medium')
      .input('fileUrl', sql.NVarChar, fileUrl)
      .query('INSERT INTO Requirements (ProjectId, Title, Content, Priority, FileUrl) OUTPUT inserted.* VALUES (@projectId, @title, @content, @priority, @fileUrl)');
    
    res.status(201).json({ message: 'Requirement uploaded successfully', requirement: result.recordset[0] });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ message: err.message });
  }
};

const getRequirements = async (req, res) => {
  const { projectId } = req.params;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('projectId', sql.Int, projectId)
      .query('SELECT * FROM Requirements WHERE ProjectId = @projectId ORDER BY CreatedAt DESC');
    
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateRequirementStatus = async (req, res) => {
  const { reqId } = req.params;
  const { status } = req.body;
  try {
    const pool = await poolPromise;
    await pool.request()
      .input('reqId', sql.Int, reqId)
      .input('status', sql.NVarChar, status)
      .query('UPDATE Requirements SET Status = @status WHERE ReqId = @reqId');
    
    res.json({ message: 'Requirement status updated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createRequirement, getRequirements, updateRequirementStatus, uploadRequirementDoc };
