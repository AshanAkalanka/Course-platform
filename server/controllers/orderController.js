const pool = require('../config/db');
const { createNotification } = require('./notificationController');

// POST /api/orders/validate-coupon
const validateCoupon = async (req, res) => {
    try {
        const { code, course_id } = req.body;
        if (!code) return res.status(400).json({ valid: false, message: 'Please enter a coupon code' });

        const [rows] = await pool.execute(
            'SELECT * FROM coupons WHERE code = ? AND is_active = 1',
            [code.trim().toUpperCase()]
        );

        if (rows.length === 0) {
            return res.status(404).json({ valid: false, message: 'Invalid or expired coupon code' });
        }

        const coupon = rows[0];

        // Fetch course price
        const [courseRows] = await pool.execute('SELECT price, discount_price FROM courses WHERE id = ?', [course_id]);
        const originalPrice = Number(courseRows[0]?.discount_price || courseRows[0]?.price || 49.99);
        const discountAmount = Number(((originalPrice * coupon.discount_percent) / 100).toFixed(2));
        const finalPrice = Math.max(0, Number((originalPrice - discountAmount).toFixed(2)));

        res.json({
            valid: true,
            code: coupon.code,
            discountPercent: coupon.discount_percent,
            originalPrice,
            discountAmount,
            finalPrice,
            message: `Coupon "${coupon.code}" applied! (${coupon.discount_percent}% off)`
        });
    } catch (error) {
        console.error('validateCoupon error:', error);
        res.status(500).json({ valid: false, message: 'Failed to validate coupon' });
    }
};

// POST /api/orders/checkout-demo
const processDemoCheckout = async (req, res) => {
    try {
        const userId = req.user.id;
        const { course_id, coupon_code, payment_method = 'demo_card' } = req.body;

        if (!course_id) return res.status(400).json({ message: 'Course ID is required' });

        const [courseRows] = await pool.execute('SELECT * FROM courses WHERE id = ?', [course_id]);
        if (courseRows.length === 0) return res.status(404).json({ message: 'Course not found' });
        const course = courseRows[0];

        // Calculate final price with optional coupon
        let originalPrice = Number(course.discount_price || course.price || 49.99);
        let discountAmount = 0.00;
        let appliedCoupon = null;

        if (coupon_code) {
            const [couponRows] = await pool.execute(
                'SELECT * FROM coupons WHERE code = ? AND is_active = 1',
                [coupon_code.trim().toUpperCase()]
            );
            if (couponRows.length > 0) {
                appliedCoupon = couponRows[0].code;
                discountAmount = Number(((originalPrice * couponRows[0].discount_percent) / 100).toFixed(2));
            }
        }

        const finalAmount = Math.max(0, Number((originalPrice - discountAmount).toFixed(2)));
        const orderNumber = `EDF-ORD-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
        const transactionId = `txn_demo_${Math.random().toString(36).substring(2, 12)}`;

        // Insert Order Record
        const [orderResult] = await pool.execute(
            `INSERT INTO orders (order_number, user_id, course_id, amount, original_amount, discount_amount, coupon_code, payment_method, payment_status, transaction_id)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'completed', ?)`,
            [orderNumber, userId, course_id, finalAmount, originalPrice, discountAmount, appliedCoupon, payment_method, transactionId]
        );

        // Instantly approve student enrollment upon successful payment!
        await pool.execute(
            `INSERT INTO enrollments (user_id, course_id, status)
             VALUES (?, ?, 'approved')
             ON DUPLICATE KEY UPDATE status = 'approved', updated_at = NOW()`,
            [userId, course_id]
        );

        // Send confirmation notification
        await createNotification(
            userId,
            'Order Confirmed! 🚀',
            `Your purchase of "${course.title}" was successful (Order #${orderNumber}). You now have full access!`
        );

        res.status(201).json({
            success: true,
            message: 'Payment completed successfully! You are now enrolled.',
            order: {
                id: orderResult.insertId,
                orderNumber,
                transactionId,
                courseTitle: course.title,
                courseId: course.id,
                amountPaid: finalAmount,
                originalPrice,
                discountAmount,
                couponCode: appliedCoupon,
                paymentMethod: 'Demo Credit Card (Instant)',
                purchaseDate: new Date()
            }
        });
    } catch (error) {
        console.error('processDemoCheckout error:', error);
        res.status(500).json({ message: 'Checkout processing failed' });
    }
};

// GET /api/orders/my-orders
const getMyOrders = async (req, res) => {
    try {
        const [rows] = await pool.execute(
            `SELECT o.*, c.title AS course_title, c.thumbnail AS course_thumbnail
             FROM orders o
             JOIN courses c ON o.course_id = c.id
             WHERE o.user_id = ?
             ORDER BY o.created_at DESC`,
            [req.user.id]
        );
        res.json(rows);
    } catch (error) {
        console.error('getMyOrders error:', error);
        res.status(500).json({ message: 'Failed to fetch purchase orders' });
    }
};

module.exports = { validateCoupon, processDemoCheckout, getMyOrders };
