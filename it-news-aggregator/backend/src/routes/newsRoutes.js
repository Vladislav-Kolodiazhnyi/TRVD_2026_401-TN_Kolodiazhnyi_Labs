// src/routes/newsRoutes.js
const express = require('express');
const router = express.Router();
const { 
    getNews, 
    getNewsById, 
    toggleLike, 
    toggleSave,
    createNews,
    updateNews,
    deleteNews
} = require('../controllers/newsController');

const { protect, authorize } = require('../middlewares/authMiddleware');

// Для всіх
router.get('/', getNews);
router.get('/:id', getNewsById);

// Тільки авторизовані користувачі
router.post('/:id/like', protect, toggleLike);
router.post('/:id/save', protect, toggleSave);

// Тільки Адміни
router.post('/', protect, authorize('admin'), createNews);
router.put('/:id', protect, authorize('admin'), updateNews);
router.delete('/:id', protect, authorize('admin'), deleteNews);

module.exports = router;