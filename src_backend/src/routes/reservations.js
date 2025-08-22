const express = require('express');
const { createReservation, getUserReservations, cancelReservation, extendReservation } = require('../controllers/reservationController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, createReservation);
router.get('/my', protect, getUserReservations);
router.put('/:id/cancel', protect, cancelReservation);
router.put('/:id/extend', protect, extendReservation);

module.exports = router;
