const express = require('express');
const {
  createParkingLot,
  getAllParkingLotsAdmin,
  updateParkingLot,
  deleteParkingLot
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

module.exports = router;