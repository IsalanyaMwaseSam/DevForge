const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { uploadFile, getFilesByProject, downloadFile } = require('../controllers/fileController');
const auth = require('../middleware/authMiddleware');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage: storage });

router.post('/upload', auth, upload.single('file'), uploadFile);
router.get('/project/:projectId', auth, getFilesByProject);
router.get('/download/:fileId', auth, downloadFile);

module.exports = router;
