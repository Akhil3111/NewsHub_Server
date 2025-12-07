// routes/summaryRoutes.js
const express = require('express');
const router = express.Router();
// NOTE: We import the controller from the articleController, as that's where the function was defined.
const { getDailySummary } = require('../controllers/articleController'); 

// Maps GET /api/summary/daily to the getDailySummary controller function
router.route('/daily').get(getDailySummary); 

module.exports = router;