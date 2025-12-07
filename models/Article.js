const mongoose = require('mongoose');

// Define the schema for the news article
const ArticleSchema = new mongoose.Schema({
    // --- Core Aggregation Fields ---
    headline: {
        type: String,
        required: true,
        trim: true,
    },
    shortDescription: {
        type: String,
        required: true,
    },
    articleUrl: {
        type: String,
        required: true,
        unique: true, // Ensures no duplicate articles based on URL
    },
    newspaper: {
        type: String,
        required: true,
        enum: ['The Hindu', 'TOI', 'IE', 'HT', 'Other'], // Define known newspapers
    },
    category: {
        type: String,
        required: true,
        default: 'General', // e.g., 'National', 'Sports', 'Business'
    },
    publishDate: {
        type: Date,
        required: true,
    },
    
    // --- AI-Powered Feature Fields ---
    
    // 1. Cross-Newspaper Comparison (Clustering)
    clusterId: {
        type: String,
        index: true, // Index for quick grouping lookup
        default: null, // Set by the scheduled pipeline
    },
    embedding: {
        type: [Number], // Store the vector embedding (e.g., 768 or 1024 dimensions)
        default: [],
    },

    // 2. Simplified News Explanation
    simplifiedText: {
        type: String,
        default: null,
    },

    // 3. Bias & Sentiment Detection
    sentimentScore: {
        type: Number, // e.g., -1 (negative) to 1 (positive)
        default: 0,
    },
    biasLabel: {
        type: String, // e.g., 'Neutral', 'Slightly Left', 'Slightly Right'
        default: 'Neutral',
    },

    // --- Maintenance & Cleanup ---
    // Mongoose handles 'createdAt' and 'updatedAt'
}, { timestamps: true });

// --- TTL Index for Auto-Cleanup (Essential for Free Tier) ---
// Documents will expire and be deleted 14 days (14 * 24 * 60 * 60 seconds) after creation
ArticleSchema.index({ createdAt: 1 }, { expireAfterSeconds: 14 * 24 * 60 * 60 });

module.exports = mongoose.model('Article', ArticleSchema);