const asyncHandler = require('express-async-handler');
const Article = require('../models/Article');

// Helper: Defines pagination constants
const ARTICLES_PER_PAGE = 20;
const SIMILARITY_THRESHOLD = 0.80; // Fixed threshold as per your requirement

/**
 * Helper function to calculate Cosine Similarity between two vectors (arrays of numbers).
 */
const calculateCosineSimilarity = (vecA, vecB) => {
    let dotProduct = 0;
    let magnitudeA = 0;
    let magnitudeB = 0;

    if (vecA.length !== vecB.length) return 0;

    for (let i = 0; i < vecA.length; i++) {
        dotProduct += vecA[i] * vecB[i];
        magnitudeA += vecA[i] * vecA[i];
        magnitudeB += vecB[i] * vecB[i];
    }

    magnitudeA = Math.sqrt(magnitudeA);
    magnitudeB = Math.sqrt(magnitudeB);

    if (magnitudeA === 0 || magnitudeB === 0) return 0;

    return dotProduct / (magnitudeA * magnitudeB);
};


/**
 * @desc Get all articles, supporting filtering (by newspaper/category) and pagination.
 */
const getArticles = asyncHandler(async (req, res) => {
    const { page, newspaper, category } = req.query;

    let filter = {};
    if (newspaper) {
        filter.newspaper = new RegExp(newspaper, 'i');
    }
    if (category) {
        filter.category = category;
    }

    const pageNumber = parseInt(page) || 1;
    const skip = (pageNumber - 1) * ARTICLES_PER_PAGE;

    const articles = await Article.find(filter)
        .sort({ publishDate: -1 })
        .skip(skip)
        .limit(ARTICLES_PER_PAGE)
        // Select all necessary fields
        .select('-__v');

    const totalCount = await Article.countDocuments(filter);

    res.status(200).json({
        articles,
        page: pageNumber,
        totalPages: Math.ceil(totalCount / ARTICLES_PER_PAGE),
        totalArticles: totalCount
    });
});

/**
 * @desc Find articles covering the same event using Vector Similarity (Threshold Comparison).
 * @route GET /api/articles/compare/:articleId
 */
const getClusterArticles = asyncHandler(async (req, res) => {
    const articleId = req.params.articleId;
    console.log(`[Comparison] Request received for Article ID: ${articleId}`);

    if (!articleId) {
        res.status(400).json({ message: 'Article ID is required for comparison.' });
        return;
    }

    try {
        // 1. Fetch the source article and its embedding
        // Explicitly select embedding to be safe
        const sourceArticle = await Article.findById(articleId).select('+embedding');

        if (!sourceArticle) {
            console.log(`[Comparison] Source article not found: ${articleId}`);
            res.status(404).json({ message: 'Source article not found.' });
            return;
        }

        if (!sourceArticle.embedding || sourceArticle.embedding.length === 0) {
            console.log(`[Comparison] Source article has no embedding: ${articleId}`);
            res.status(404).json({ message: 'Source article lacks embedding data. AI processing may be pending.' });
            return;
        }

        const sourceEmbedding = sourceArticle.embedding;

        // 2. Fetch ALL potentially related articles (limit candidates for performance)
        const candidates = await Article.find({
            _id: { $ne: articleId },
            embedding: { $exists: true, $ne: [] }
        }).select('+embedding -__v').limit(500);

        console.log(`[Comparison] Found ${candidates.length} candidates for comparison.`);

        // 3. Perform Similarity Calculation and Filtering (Threshold Logic)
        let relatedArticles = [];

        for (const candidate of candidates) {
            // Step 2: Measure similarity
            const similarity = calculateCosineSimilarity(sourceEmbedding, candidate.embedding);

            // Step 3: Use a similarity threshold
            if (similarity >= SIMILARITY_THRESHOLD) {
                const related = candidate.toObject();
                related.similarityScore = similarity;
                relatedArticles.push(related);
            }
        }

        // 4. Sort & Display (STEP 4)
        relatedArticles.sort((a, b) => b.similarityScore - a.similarityScore);

        // Add the source article back to the results list
        const sourceData = sourceArticle.toObject();
        sourceData.similarityScore = 1.0;
        relatedArticles.unshift(sourceData);

        console.log(`[Comparison] Returning ${relatedArticles.length} related articles (including source).`);

        if (relatedArticles.length <= 1) { // Only the source article itself was found
            res.status(404).json({ message: 'No significant matching coverage found across papers (Below 80% similarity).' });
            return;
        }

        res.status(200).json(relatedArticles);

    } catch (error) {
        console.error('[Comparison Error]:', error);
        res.status(500).json({ message: `Server Error during comparison: ${error.message}` });
    }
});

const getDailySummary = asyncHandler(async (req, res) => {
    const latestArticle = await Article.findOne({})
        .sort({ publishDate: -1 })
        .select('simplifiedText');

    const summaryText = latestArticle?.simplifiedText || "The AI is currently compiling the daily news digest. Please check back later!";

    res.status(200).json({
        date: new Date().toISOString().split('T')[0],
        timeOfDay: (new Date().getHours() < 12) ? 'Morning' : 'Evening',
        summary: summaryText,
    });
});


module.exports = {
    getArticles,
    getClusterArticles,
    getDailySummary,
};