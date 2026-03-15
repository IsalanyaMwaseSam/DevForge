const express = require('express');
const router = express.Router();
const { createRequirement, getRequirements, updateRequirementStatus, uploadRequirementDoc } = require('../controllers/requirementController');
const auth = require('../middleware/authMiddleware');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

router.post('/', auth, createRequirement);
router.post('/upload', auth, upload.single('document'), uploadRequirementDoc);
router.get('/:projectId', auth, getRequirements);
router.patch('/:reqId', auth, updateRequirementStatus);

module.exports = router;
