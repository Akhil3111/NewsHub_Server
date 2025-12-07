const express = require('express');
const router = express.Router();
const {
    getArticles,
    getClusterArticles,
    getDailySummary
} = require('../controllers/articleController');

// Main Feed and Filtering: GET /api/articles?page=1&newspaper=X
router.route('/').get(getArticles);

// Cross-Newspaper Comparison: GET /api/articles/compare/:articleId
router.route('/compare/:articleId').get(getClusterArticles);

// Daily AI Summary: GET /api/summary/daily
router.route('/summary/daily').get(getDailySummary);

module.exports = router;