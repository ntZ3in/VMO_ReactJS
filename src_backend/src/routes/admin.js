const express = require('express');
const {
  createParkingLot,
  getAllParkingLotsAdmin,
  updateParkingLot,
  deleteParkingLot,
  getAllUsersAdmin,
  updateUserStatus,
  updateUserRole
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// All routes require admin access
router.use(protect, adminOnly);

// Parking lot management
router.post('/parking-lots', createParkingLot);
router.get('/parking-lots', getAllParkingLotsAdmin);
router.put('/parking-lots/:id', updateParkingLot);
router.delete('/parking-lots/:id', deleteParkingLot);

// User management
router.get('/users', getAllUsersAdmin);
router.put('/users/:id/status', updateUserStatus);
router.put('/users/:id/role', updateUserRole);

module.exports = router;