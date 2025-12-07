// routes/bookmarkRoutes.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { toggleBookmark, getBookmarks } = require('../controllers/bookmarkController');

router.route('/').get(protect, getBookmarks);           // Requires JWT
router.route('/toggle').post(protect, toggleBookmark); // Requires JWT

module.exports = router;