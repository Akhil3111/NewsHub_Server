const asyncHandler = require('express-async-handler');
const Bookmark = require('../models/Bookmark');
const Article = require('../models/Article');

/**
 * @desc Toggle (Add/Remove) an article bookmark
 * @route POST /api/bookmark/toggle
 * @access Private (Protected)
 */
const toggleBookmark = asyncHandler(async (req, res) => {
    const { articleId } = req.body;
    const userId = req.user._id;

    // 1. Check if it exists
    const existingBookmark = await Bookmark.findOne({ user: userId, article: articleId });

    if (existingBookmark) {
        // REMOVE (UNBOOKMARK)
        await existingBookmark.deleteOne();
        res.status(200).json({ message: 'Bookmark removed successfully.', status: 'removed' });
    } else {
        // ADD (BOOKMARK)
        const article = await Article.findById(articleId).select('articleUrl');
        if (!article) {
            res.status(404);
            throw new Error('Article not found.');
        }

        await Bookmark.create({
            user: userId,
            article: articleId,
            articleUrl: article.articleUrl
        });

        res.status(201).json({ message: 'Bookmark added successfully.', status: 'added' });
    }
});

/**
 * @desc Get all bookmarks for the logged-in user
 * @route GET /api/bookmark/
 * @access Private (Protected)
 */
const getBookmarks = asyncHandler(async (req, res) => {
    const bookmarks = await Bookmark.find({ user: req.user._id })
        .populate('article', 'headline shortDescription newspaper articleUrl publishDate clusterId sentimentScore biasLabel simplifiedText')
        .sort({ createdAt: -1 });

    res.status(200).json(bookmarks);
});

module.exports = { toggleBookmark, getBookmarks };