const express = require('express');
const { getAllParkingLots, getParkingLot } = require('../controllers/parkingController');

const router = express.Router();

router.get('/', getAllParkingLots);
router.get('/:id', getParkingLot);

module.exports = router;
