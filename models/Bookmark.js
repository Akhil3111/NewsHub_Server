// models/Bookmark.js
const mongoose = require('mongoose');

const BookmarkSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    article: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Article',
        required: true,
    },
    // Allows easy lookup for the front end (e.g., if the article is still valid)
    articleUrl: {
        type: String,
        required: true,
    }
}, { timestamps: true });

// Ensure a user can only bookmark an article once
BookmarkSchema.index({ user: 1, article: 1 }, { unique: true }); 

module.exports = mongoose.model('Bookmark', BookmarkSchema);