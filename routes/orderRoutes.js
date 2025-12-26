const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const authMiddleware = require('../middlewares/authMiddleware');
const adminMiddleware = require('../middlewares/adminMiddleware');
const upload = require('../middlewares/uploadMiddleware');

// All order routes require authentication
router.use(authMiddleware);

// User routes
router.post('/create', orderController.createOrder);
router.get('/my-orders', orderController.getMyOrders);
router.get('/:id', orderController.getOrderById);
router.post('/upload-payment/:id', upload.single('payment_proof'), orderController.uploadPaymentProof);

// Admin routes
router.get('/admin/all', adminMiddleware, orderController.getAllOrders);
router.put('/status/:id', adminMiddleware, orderController.updateOrderStatus);

module.exports = router;
