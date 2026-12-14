const express = require('express');
const router = express.Router();
const {
  getUsers,
  getUserById,
  updateProfile,
  updatePassword,
  addToWishlist,
  removeFromWishlist,
  deleteUser,
  updateUserRole,
  updateUserStatus,
  updateUser
} = require('../controllers/userController');
const { getMe } = require('../controllers/authController');
const { protect, requireEmailVerification, optionalAuth } = require('../middleware/auth');
const { 
  requireAdmin, 
  requireOwnershipOrAdmin 
} = require('../middleware/admin');
const { apiRateLimit, adminRateLimit } = require('../middleware/security');

// Public routes
router.get('/public/:id', apiRateLimit, optionalAuth, getUserById); // Public profile view

// Protected routes - require authentication
router.use(protect);
router.use(apiRateLimit);

// User's own profile routes
router.get('/profile', getMe); // Get own profile
router.put('/profile', updateProfile); // Update own profile
router.put('/password', updatePassword); // Change own password

// Admin routes (the admin role is the gate, as for products and orders)
router.get('/', adminRateLimit, requireAdmin, getUsers); // Get all users
router.get('/:id', adminRateLimit, requireOwnershipOrAdmin('_id'), getUserById); // Get specific user
router.put('/:id/role', adminRateLimit, requireAdmin, updateUserRole); // Update user role
router.put('/:id/status', adminRateLimit, requireAdmin, updateUserStatus); // Update user status
router.put('/:id', adminRateLimit, requireAdmin, updateUser); // Update user
router.delete('/:id', adminRateLimit, requireAdmin, deleteUser); // Delete user

// Wishlist management (requires email verification)
router.post('/wishlist/:productId', requireEmailVerification, addToWishlist);
router.delete('/wishlist/:productId', requireEmailVerification, removeFromWishlist);

module.exports = router;
