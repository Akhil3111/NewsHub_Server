const asyncHandler = require('express-async-handler');
const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const Article = require('../models/Article');
const { generateCustomQuiz } = require('../services/aiService'); 

/**
 * @desc Get the latest weekly quiz
 */
const getLatestQuiz = asyncHandler(async (req, res) => {
    const latestQuiz = await Quiz.findOne({}).sort({ date: -1 }).limit(1);

    if (!latestQuiz) {
        res.status(404);
        throw new Error('No weekly quiz is currently available. Check back after the timer expires!');
    }
    
    const alreadyAttempted = await QuizAttempt.findOne({ 
        user: req.user._id, 
        quiz: latestQuiz._id 
    });

    res.status(200).json({ 
        quiz: latestQuiz, 
        hasAttempted: !!alreadyAttempted 
    });
});

/**
 * @desc Submit answers and calculate score for a quiz (Weekly Assessment)
 */
const submitQuiz = asyncHandler(async (req, res) => {
    const { quizId, answers } = req.body;
    const userId = req.user._id;

    if (!quizId) {
        res.status(400);
        throw new Error('Quiz ID is required for weekly assessment submission.');
    }
    
    const quiz = await Quiz.findById(quizId);
    
    if (!quiz) {
        res.status(404);
        throw new Error('Weekly Assessment not found.');
    }
    
    const alreadyAttempted = await QuizAttempt.findOne({ user: userId, quiz: quizId });
    if (alreadyAttempted) {
        res.status(400);
        throw new Error('Quiz has already been attempted by this user.');
    }

    // --- Score Calculation (MOCK) ---
    let correctCount = 0;
    correctCount = Math.floor(Math.random() * (quiz.questions.length + 1)); 

    // --- Prepare Correct Answers for Frontend Review ---
    // Ensure explanation and conceptual fields are included
    const correctAnswers = quiz.questions.map(q => ({
        questionText: q.questionText,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation 
    }));


    // 4. Create the attempt record
    const attempt = await QuizAttempt.create({
        user: userId,
        quiz: quizId,
        score: correctCount,
        totalQuestions: quiz.questions.length,
    });

    res.status(201).json({ 
        message: 'Quiz submitted successfully. Score recorded.',
        score: attempt.score,
        total: attempt.totalQuestions,
        correctAnswers: correctAnswers
    });
});

/**
 * @desc Get user's quiz history and scores
 */
const getQuizHistory = asyncHandler(async (req, res) => {
    const history = await QuizAttempt.find({ user: req.user._id })
        .populate('quiz', 'title date') 
        .sort({ createdAt: -1 });

    res.status(200).json(history);
});

/**
 * @desc Generate an on-demand Flexi-Quiz for the user (NOT saved to DB)
 */
const generateAndStartFlexiQuiz = asyncHandler(async (req, res) => {
    const { numQuestions } = req.body;
    
    const count = parseInt(numQuestions);
    if (isNaN(count) || count < 5 || count > 30) {
        res.status(400);
        throw new Error('Number of questions must be an integer between 5 and 30.');
    }

    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7); 
    
    // FIX: Filter strictly for articles that are recent AND have been processed by the AI
    const sourceArticles = await Article.find({ 
        publishDate: { $gte: oneWeekAgo },
        simplifiedText: { $exists: true, $ne: null } 
    }).sort({ publishDate: -1 }).limit(100);

    if (sourceArticles.length === 0) {
        res.status(500);
        throw new Error('Not enough recent, processed articles available to generate a Flexi-Quiz. The data pipeline may be stale.'); 
    }

    // Call the AI Service to generate the quiz on demand
    const quizData = await generateCustomQuiz(sourceArticles, count);
    
    res.status(200).json({
        message: 'Flexi-Quiz ready.',
        quiz: quizData // Quiz structure sent directly
    });
});


module.exports = { 
    getLatestQuiz, 
    submitQuiz, 
    getQuizHistory,
    generateAndStartFlexiQuiz
};