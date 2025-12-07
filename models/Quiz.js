// models/Quiz.js
const mongoose = require('mongoose');

const QuizSchema = new mongoose.Schema({
    date: {
        type: Date,
        required: true,
        unique: true, // Only one quiz per week/date
    },
    title: {
        type: String,
        required: true,
    },
    questions: [ // Array of questions
        {
            questionText: { type: String, required: true },
            options: [{ type: String, required: true }],
            correctAnswer: { type: String, required: true }, // Store the correct option
            sourceArticle: { 
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Article',
            },
        }
    ],
}, { timestamps: true });

module.exports = mongoose.model('Quiz', QuizSchema);