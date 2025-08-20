const mongoose = require('mongoose');
const Reservation = require('../models/Reservation');
const ParkingLot = require('../models/ParkingLot');

// POST /api/reservations
const createReservation = async (req, res) => {
  try {
    const userId = req.user._id;

    // ép kiểu ObjectId
    const parkingLotId = new mongoose.Types.ObjectId(req.body.parkingLotId);
    const slotObjectId  = new mongoose.Types.ObjectId(req.body.slotId);

    // Đơn giá: lấy theo lot nếu FE không gửi; ở đây nhận từ FE
    const hourlyRate = req.body.pricing?.hourlyRate ?? req.body.hourlyRate;

    const reservation = await Reservation.create({
      user: userId,
      parkingLot: parkingLotId,
      slotId: slotObjectId,
      slotName: req.body.slotName,
      vehicle: req.body.vehicle, // {licensePlate, vehicleType, ...}
      startTime: new Date(req.body.startTime),
      endTime: new Date(req.body.endTime),
      status: req.body.status || 'confirmed',
      pricing: {
        hourlyRate,
        discount: req.body.pricing?.discount || 0
      },
      notes: req.body.notes
    });

    // Cập nhật trạng thái slot => reserved
    const lot = await ParkingLot.findById(parkingLotId);
    if (!lot) {
      return res.status(404).json({ success: false, message: 'Parking lot not found' });
    }
    const slot = lot.slots.id(slotObjectId);
    if (!slot) {
      return res.status(404).json({ success: false, message: 'Slot not found' });
    }
    if (slot.status !== 'available') {
      return res.status(400).json({ success: false, message: 'Slot is not available' });
    }
    slot.status = 'reserved';
    await lot.save(); // trigger pre('save') để cập nhật capacity

    res.status(201).json({
      success: true,
      message: 'Reservation created successfully',
      data: reservation
    });
  } catch (error) {
    console.error('❌ Reservation creation failed:', error);
    res.status(400).json({ success: false, message: error.message || 'Failed to create reservation' });
  }
};

// GET /api/reservations/my
const getUserReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find({ user: req.user._id })
      .populate('parkingLot', 'name code address pricing')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: reservations });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = { createReservation, getUserReservations };
