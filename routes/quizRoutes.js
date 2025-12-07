// routes/quizRoutes.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { 
    getLatestQuiz, 
    submitQuiz, 
    getQuizHistory, 
    generateAndStartFlexiQuiz // NEW IMPORT
} = require('../controllers/quizController');

// Weekly Quiz Endpoints
router.route('/latest').get(protect, getLatestQuiz); 
router.route('/submit').post(protect, submitQuiz);    
router.route('/history').get(protect, getQuizHistory); 

// Flexi-Quiz Endpoint
router.route('/generate-flexi').post(protect, generateAndStartFlexiQuiz); // NEW ROUTE

module.exports = router;