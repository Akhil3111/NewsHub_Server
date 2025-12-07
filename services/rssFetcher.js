const Parser = require('rss-parser');

const parser = new Parser({
    customFields: {
        item: [['media:content', 'mediaContent']],
    },
});

/**
 * Parses the RSS_FEED_CONFIG from .env and prepares the list of feeds.
 */
const getFeedList = () => {
    const configString = process.env.RSS_FEED_CONFIG;
    if (!configString) {
        console.error('FATAL: RSS_FEED_CONFIG not set in .env.');
        return [];
    }

    // Split the comma-separated config keys
    const feedKeys = configString.split(',').map(key => key.trim());

    // Map keys to name, URL, and category
    return feedKeys.map(key => {
        const url = process.env[key];
        const nameParts = key.split('_');
        const name = nameParts.slice(0, -2).join(' ').replace(/(^\w|\s\w)/g, m => m.toUpperCase()); // e.g., 'THE_HINDU_GENERAL_URL' -> 'The Hindu'

        // Example of normalization: Use a standardized name
        let normalizedName;
        if (key.includes('HINDU')) normalizedName = 'The Hindu';
        else if (key.includes('TOI')) normalizedName = 'TOI';
        else if (key.includes('IE')) normalizedName = 'Indian Express';
        else if (key.includes('HT')) normalizedName = 'Hindustan Times';
        else normalizedName = name; // Fallback

        return {
            name: normalizedName, // <-- Use the standardized, clean name
            url: url,
            category: 'General', // Default category; we can use AI for refinement later
        };
    }).filter(feed => feed.url); // Filter out any entries where URL might be missing
};

/**
 * Fetches and parses all defined RSS feeds.
 * @returns {Array} Array of processed article objects ready for AI enrichment.
 */
const fetchAllRssFeeds = async () => {
    const NEWS_FEEDS = getFeedList(); // Dynamically load feeds
    const allArticles = [];

    for (const feed of NEWS_FEEDS) {
        if (!feed.url) {
            console.log(`\t[Fetcher] Skipping feed for ${feed.name}: URL is missing.`);
            continue;
        }

        try {
            // ... (rest of the fetching logic remains the same) ...
            const rssData = await parser.parseURL(feed.url);

            rssData.items.forEach(item => {
                const description = item.contentSnippet || item.description || '';

                const article = {
                    headline: item.title,
                    shortDescription: description.trim() || item.title.substring(0, 100) + '...',
                    articleUrl: item.link,
                    newspaper: feed.name,
                    category: feed.category,
                    publishDate: item.pubDate ? new Date(item.pubDate) : new Date(),
                };

                if (article.headline && article.articleUrl) {
                    allArticles.push(article);
                }
            });
            console.log(`\t[Fetcher] Successfully processed ${rssData.items.length} items from ${feed.name}.`);

        } catch (error) {
            console.error(`\t[Fetcher] Error fetching feed from ${feed.name} (${feed.url}):`, error.message);
        }
    }

    return allArticles;
};

// Export the function for the pipeline to use
module.exports = { fetchAllRssFeeds };