const express = require('express');
const router = express.Router();
const { createTicket, getTicketsByProject } = require('../controllers/ticketController');
const auth = require('../middleware/authMiddleware');

router.post('/', auth, createTicket);
router.get('/:projectId', auth, getTicketsByProject);

module.exports = router;
