// services/scheduler/pipeline.js

const Article = require('../../models/Article');
const Quiz = require('../../models/Quiz');
const { fetchAllRssFeeds } = require('../rssFetcher');
const {
    getEmbedding,
    analyzeSentimentAndBias,
    generateSimplifiedText,
    generateWeeklyQuiz
} = require('../aiService');

const WEEKLY_QUIZ_COUNT = 15; // Fixed requirement

/**
 * Orchestrates the full data ingestion and AI processing pipeline.
 */
const runNewsPipeline = async () => {
    console.log(`\n--- 🚀 Starting News Processing Pipeline at ${new Date().toLocaleTimeString()} ---`);

    try {
        // STEP 1: Fetch Raw Articles
        const rawArticles = await fetchAllRssFeeds();
        console.log(`\t1. Fetched ${rawArticles.length} new articles from RSS.`);

        const articlesToSave = [];

        for (const rawArticle of rawArticles) {
            try {
                // Check if article already exists (by URL)
                const existingArticle = await Article.findOne({ articleUrl: rawArticle.articleUrl });
                if (existingArticle) {
                    continue;
                }

                // STEP 2: Call External AI Agents (Enrichment)
                console.log(`\t   - Processing: ${rawArticle.headline.substring(0, 30)}...`);

                const embedding = await getEmbedding(rawArticle.headline + ' ' + rawArticle.shortDescription);
                const { sentimentScore, biasLabel } = await analyzeSentimentAndBias(rawArticle.shortDescription);
                const simplifiedText = await generateSimplifiedText(rawArticle.shortDescription);

                const processedArticle = {
                    ...rawArticle,
                    embedding,
                    sentimentScore,
                    biasLabel,
                    simplifiedText,
                };

                articlesToSave.push(processedArticle);

            } catch (aiError) {
                console.error(`\t   - AI Processing Error for article ${rawArticle.articleUrl}:`, aiError.message);
            }
        }

        // STEP 3: Save to Database
        if (articlesToSave.length > 0) {
            const result = await Article.insertMany(articlesToSave, { ordered: false, rawResult: true });
            console.log(`\t2. Successfully saved ${result.insertedCount} new articles.`);
        } else {
            console.log('\t2. No new articles to save.');
        }

        // STEP 5: WEEKLY QUIZ Generation (Once per week)
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

        const quizExistsRecently = await Quiz.findOne({
            createdAt: { $gte: oneWeekAgo }
        });

        if (!quizExistsRecently) {
            console.log('\t5. Starting WEEKLY Quiz generation...');

            // Get the latest 100 articles as source material
            const sourceArticles = await Article.find({}).sort({ publishDate: -1 }).limit(100);

            if (sourceArticles.length > 0) {
                // Generate the fixed 15-question quiz
                const quizData = await generateWeeklyQuiz(sourceArticles, WEEKLY_QUIZ_COUNT);

                await Quiz.create(quizData);
                console.log(`\t6. Successfully generated and saved the ${WEEKLY_QUIZ_COUNT}-question Weekly Quiz.`);
            } else {
                console.log('\t5. Not enough articles to generate a quiz.');
            }
        } else {
            console.log(`\t5. Weekly Quiz already exists. Last generated on ${quizExistsRecently.createdAt.toDateString()}. Skipping.`);
        }

    } catch (error) {
        console.error('❌ Pipeline failed:', error.message);
    } finally {
        console.log(`--- ✅ Pipeline Finished at ${new Date().toLocaleTimeString()} ---\n`);
    }
};

module.exports = { runNewsPipeline };