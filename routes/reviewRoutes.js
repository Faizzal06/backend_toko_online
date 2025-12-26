const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const authMiddleware = require('../middlewares/authMiddleware');
const adminMiddleware = require('../middlewares/adminMiddleware');

// Public routes
router.get('/product/:productId', reviewController.getProductReviews);

// Protected user routes
router.post('/', authMiddleware, reviewController.createReview);

// Admin routes
router.get('/pending', authMiddleware, adminMiddleware, reviewController.getPendingReviews);
router.put('/approve/:id', authMiddleware, adminMiddleware, reviewController.approveReview);
router.delete('/:id', authMiddleware, adminMiddleware, reviewController.deleteReview);

module.exports = router;
