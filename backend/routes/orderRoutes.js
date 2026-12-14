const express = require('express');
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getOrder,
  getAllOrders,
  updateOrderStatus,
  getOrderStats
} = require('../controllers/orderController');
const { protect } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/admin');
const { createOrderValidator, idValidator } = require('../utils/validators');
const { createRateLimit } = require('../middleware/security');

// A request with a token must be valid; a request without one is a guest order
const protectIfToken = (req, res, next) =>
  req.headers.authorization ? protect(req, res, next) : next();

// Guest orders need no account, so limit them per IP against spam
const guestOrderLimiter = createRateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10,
  skip: (req) => Boolean(req.user),
  message: {
    success: false,
    message: 'Too many orders from this network. Please try again later.'
  }
});

// Admin routes (must come before parameterized routes)
router.get('/stats/dashboard', protect, requireAdmin, getOrderStats);
router.get('/all', protect, requireAdmin, getAllOrders);
router.put('/:id/status', protect, requireAdmin, idValidator, updateOrderStatus);

// Order placement (guests and logged-in users)
router.post('/', protectIfToken, guestOrderLimiter, createOrderValidator, createOrder);

// User routes
router.get('/myorders', protect, getMyOrders);
router.get('/:id', protect, idValidator, getOrder);

module.exports = router;
