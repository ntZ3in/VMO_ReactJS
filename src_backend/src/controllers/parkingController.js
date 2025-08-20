const ParkingLot = require('../models/ParkingLot');

// GET /api/parking
const getAllParkingLots = async (req, res) => {
  try {
    const parkingLots = await ParkingLot.find()
      .select('-__v')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: parkingLots });
  } catch (error) {
    console.error('Get parking lots error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/parking/:id
const getParkingLot = async (req, res) => {
  try {
    const parkingLot = await ParkingLot.findById(req.params.id)
      .populate('createdBy', 'fullName email');

    if (!parkingLot) {
      return res.status(404).json({ success: false, message: 'Parking lot not found' });
    }

    res.json({ success: true, data: { parkingLot } });
  } catch (error) {
    console.error('Get parking lot error:', error);
    res.status(500).json({ success: false, message: 'Failed to get parking lot', error: error.message });
  }
};

module.exports = { getAllParkingLots, getParkingLot };
