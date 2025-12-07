const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const Article = require('../models/Article');

// Load env vars
const envPath1 = path.join(__dirname, '../.env');
const envPath2 = path.join(process.cwd(), 'server/.env');
const envPath3 = path.join(process.cwd(), '.env');

dotenv.config({ path: envPath1 });
if (!process.env.MONGO_URI) dotenv.config({ path: envPath2 });
if (!process.env.MONGO_URI) dotenv.config({ path: envPath3 });

const fs = require('fs');

const logToFile = (message) => {
    fs.appendFileSync(path.join(__dirname, 'db_status.txt'), message + '\n');
};

logToFile(`Trying env paths: ${envPath1}, ${envPath2}, ${envPath3}`);
logToFile(`MONGODB_URI loaded: ${!!process.env.MONGODB_URI}`);

const debugDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        logToFile('MongoDB Connected');

        const totalArticles = await Article.countDocuments();
        logToFile(`Total Articles: ${totalArticles}`);

        const processedArticles = await Article.countDocuments({ simplifiedText: { $exists: true, $ne: null } });
        logToFile(`Articles with simplifiedText: ${processedArticles}`);

        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

        const recentArticles = await Article.countDocuments({ publishDate: { $gte: oneWeekAgo } });
        logToFile(`Recent Articles (last 7 days): ${recentArticles}`);

        const recentProcessed = await Article.countDocuments({
            publishDate: { $gte: oneWeekAgo },
            simplifiedText: { $exists: true, $ne: null }
        });
        logToFile(`Recent AND Processed Articles: ${recentProcessed}`);

        if (recentProcessed === 0) {
            logToFile("No recent processed articles found. Fetching a sample article to inspect dates...");
            const sample = await Article.findOne().sort({ publishDate: -1 });
            if (sample) {
                logToFile(`Latest Article Date: ${sample.publishDate}`);
                logToFile(`Latest Article ID: ${sample._id}`);
                logToFile(`Has simplifiedText? ${!!sample.simplifiedText}`);
            } else {
                logToFile("No articles found at all.");
            }
        }

    } catch (error) {
        logToFile(`Error: ${error.message}`);
    } finally {
        await mongoose.disconnect();
    }
};

debugDB();
