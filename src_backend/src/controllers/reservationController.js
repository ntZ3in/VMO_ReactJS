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
    const reservations = await Reservation.find({ 
      user: req.user._id,
      status: { $nin: ['cancelled', 'completed'] } // Exclude cancelled and completed reservations
    })
      .populate('parkingLot', 'name code address pricing')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: reservations });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// PUT /api/reservations/:id/cancel
const cancelReservation = async (req, res) => {
  try {
    const reservationId = req.params.id;
    const userId = req.user._id;

    const reservation = await Reservation.findOne({ _id: reservationId, user: userId });
    if (!reservation) {
      return res.status(404).json({ success: false, message: 'Reservation not found' });
    }

    if (reservation.status === 'cancelled') {
      return res.status(400).json({ success: false, message: 'Reservation already cancelled' });
    }

    // Update reservation status
    reservation.status = 'cancelled';
    await reservation.save();

    // Update slot status to available
    const lot = await ParkingLot.findById(reservation.parkingLot);
    if (lot) {
      const slot = lot.slots.id(reservation.slotId);
      if (slot) {
        slot.status = 'available';
        await lot.save();
      }
    }

    res.json({
      success: true,
      message: 'Reservation cancelled successfully',
      data: reservation
    });
  } catch (error) {
    console.error('❌ Cancel reservation failed:', error);
    res.status(400).json({ success: false, message: error.message || 'Failed to cancel reservation' });
  }
};

// PUT /api/reservations/:id/extend
const extendReservation = async (req, res) => {
  try {
    const reservationId = req.params.id;
    const userId = req.user._id;
    const { additionalHours } = req.body;

    if (!additionalHours || additionalHours <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid additional hours' });
    }

    const reservation = await Reservation.findOne({ _id: reservationId, user: userId })
      .populate('parkingLot', 'pricing');
    
    if (!reservation) {
      return res.status(404).json({ success: false, message: 'Reservation not found' });
    }

    if (reservation.status === 'cancelled' || reservation.status === 'completed') {
      return res.status(400).json({ success: false, message: `Cannot extend ${reservation.status} reservation` });
    }

    // Get hourly rate from parking lot
    const hourlyRate = reservation.parkingLot.pricing.hourly;
    if (!hourlyRate) {
      return res.status(400).json({ success: false, message: 'Parking lot pricing not available' });
    }

    // Extend end time
    const currentEndTime = new Date(reservation.endTime);
    const newEndTime = new Date(currentEndTime.getTime() + (additionalHours * 60 * 60 * 1000));
    reservation.endTime = newEndTime;

    // Initialize pricing if not exists
    if (!reservation.pricing) {
      reservation.pricing = {};
    }

    // Recalculate total hours from start to new end time
    const totalHours = Math.ceil((newEndTime - new Date(reservation.startTime)) / (1000 * 60 * 60));
    
    // Update pricing with recalculated values
    const additionalCost = hourlyRate * additionalHours;
    reservation.pricing.hourlyRate = hourlyRate;
    reservation.pricing.totalHours = totalHours;
    reservation.pricing.totalAmount = totalHours * hourlyRate;
    reservation.pricing.finalAmount = reservation.pricing.totalAmount - (reservation.pricing.discount || 0);

    await reservation.save();

    res.json({
      success: true,
      message: `Reservation extended by ${additionalHours} hours`,
      data: reservation
    });
  } catch (error) {
    console.error('❌ Extend reservation failed:', error);
    res.status(400).json({ success: false, message: error.message || 'Failed to extend reservation' });
  }
};

module.exports = { createReservation, getUserReservations, cancelReservation, extendReservation };
