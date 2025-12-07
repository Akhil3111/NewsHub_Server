// models/QuizAttempt.js (To store user's history and scores)
const mongoose = require('mongoose');

const QuizAttemptSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    quiz: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Quiz',
        required: true,
    },
    score: {
        type: Number,
        required: true,
        default: 0,
    },
    totalQuestions: {
        type: Number,
        required: true,
    },
    answers: [{ // Detailed record of user's answers
        questionId: String,
        userAnswer: String,
        isCorrect: Boolean,
    }],
}, { timestamps: true });

module.exports = mongoose.model('QuizAttempt', QuizAttemptSchema);