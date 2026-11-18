const express = require('express');
const router = express.Router();
const { validateCoupon, processDemoCheckout, getMyOrders } = require('../controllers/orderController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/validate-coupon', authMiddleware, validateCoupon);
router.post('/checkout-demo', authMiddleware, processDemoCheckout);
router.get('/my-orders', authMiddleware, getMyOrders);

module.exports = router;
