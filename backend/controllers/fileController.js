const { poolPromise, sql } = require('../config/db');
const path = require('path');

const uploadFile = async (req, res) => {
  const { projectId, taskId } = req.body;
  const userId = req.user.id;
  const file = req.file;

  if (!file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }

  try {
    const pool = await poolPromise;
    await pool.request()
      .input('projectId', sql.Int, projectId)
      .input('taskId', sql.Int, taskId || null)
      .input('fileName', sql.NVarChar, file.originalname)
      .input('filePath', sql.NVarChar, file.path)
      .input('fileType', sql.NVarChar, file.mimetype)
      .input('uploadedBy', sql.Int, userId)
      .query('INSERT INTO Files (ProjectId, TaskId, FileName, FilePath, FileType, UploadedBy) VALUES (@projectId, @taskId, @fileName, @filePath, @fileType, @uploadedBy)');

    res.status(201).json({ message: 'File uploaded successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getFilesByProject = async (req, res) => {
  const { projectId } = req.params;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('projectId', sql.Int, projectId)
      .query('SELECT f.*, u.FullName as UploaderName FROM Files f JOIN Users u ON f.UploadedBy = u.UserId WHERE f.ProjectId = @projectId ORDER BY f.UploadedAt DESC');
    
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const downloadFile = async (req, res) => {
  const { fileId } = req.params;
  try {
    const pool = await poolPromise;
    const result = await pool.request()
      .input('fileId', sql.Int, fileId)
      .query('SELECT FilePath, FileName FROM Files WHERE FileId = @fileId');
    
    if (result.recordset.length === 0) {
      return res.status(404).json({ message: 'File not found' });
    }

    const file = result.recordset[0];
    res.download(path.resolve(file.FilePath), file.FileName);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { uploadFile, getFilesByProject, downloadFile };
