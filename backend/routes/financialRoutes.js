const express = require('express');
const router = express.Router();
const { getFinancials, updateFinancials, getProjectStats, getInvoices, createInvoice } = require('../controllers/financialController');
const auth = require('../middleware/authMiddleware');

router.get('/:projectId', auth, getFinancials);
router.post('/:projectId', auth, updateFinancials);
router.get('/:projectId/stats', auth, getProjectStats);
router.get('/:projectId/invoices', auth, getInvoices);
router.post('/:projectId/invoices', auth, createInvoice);

module.exports = router;
