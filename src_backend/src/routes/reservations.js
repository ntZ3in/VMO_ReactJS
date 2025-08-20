const express = require('express');
const { createReservation, getUserReservations } = require('../controllers/reservationController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, createReservation);
router.get('/my', protect, getUserReservations);

module.exports = router;
