// backend/src/controllers/adminController.js
const News = require('../models/News');
const User = require('../models/User');
const Category = require('../models/Category');

const getDashboardStats = async (req, res, next) => {
    try {
        const [
            totalNews,
            pendingNews,
            failedNews,
            totalUsers,
            totalCategories
        ] = await Promise.all([
            News.countDocuments(),
            News.countDocuments({ aiStatus: 'pending' }),
            News.countDocuments({ aiStatus: 'failed' }),
            User.countDocuments(),
            Category.countDocuments()
        ]);

        res.status(200).json({
            success: true,
            data: {
                news: { total: totalNews, pending: pendingNews, failed: failedNews },
                users: { total: totalUsers },
                categories: { total: totalCategories }
            }
        });
    } catch (error) {
        next(error);
    }
};

module.exports = { getDashboardStats };