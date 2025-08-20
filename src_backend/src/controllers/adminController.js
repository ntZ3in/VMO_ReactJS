const ParkingLot = require('../models/ParkingLot');
const User = require('../models/User');
const Reservation = require('../models/Reservation');

// Create parking lot (Admin only)
const createParkingLot = async (req, res) => {
  try {
    const {
      name,
      code,
      address,
      capacity,
      pricing,
      operatingHours
    } = req.body;

    // Check if code already exists
    const existingLot = await ParkingLot.findOne({ code: code.toUpperCase() });
    if (existingLot) {
      return res.status(400).json({
        success: false,
        message: 'Parking lot code already exists'
      });
    }

    // Generate slots based on capacity
    const slots = [];
    const slotsPerFloor = 50;
    const floors = Math.ceil(capacity.total / slotsPerFloor);
    
    for (let floor = 1; floor <= floors; floor++) {
      const slotsInFloor = Math.min(slotsPerFloor, capacity.total - slots.length);
      
      for (let i = 1; i <= slotsInFloor; i++) {
        const row = String.fromCharCode(65 + Math.floor((i - 1) / 10)); // A, B, C...
        const number = ((i - 1) % 10) + 1;
        
        slots.push({
          slotNumber: `${row}${number.toString().padStart(2, '0')}`,
          slotName: `${row}-${number.toString().padStart(2, '0')}-F${floor}`,
          status: 'available',
          vehicleType: 'any',
          position: {
            x: (i - 1) % 10,
            y: Math.floor((i - 1) / 10),
            floor
          }
        });
      }
    }

    // Create parking lot
    const parkingLot = new ParkingLot({
      name,
      code: code.toUpperCase(),
      address,
      capacity,
      pricing,
      operatingHours,
      slots,
      createdBy: req.user._id
    });

    await parkingLot.save();

    res.status(201).json({
      success: true,
      message: 'Parking lot created successfully',
      data: { parkingLot }
    });

  } catch (error) {
    console.error('Create parking lot error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create parking lot',
      error: error.message
    });
  }
};

// Get all parking lots for admin
const getAllParkingLotsAdmin = async (req, res) => {
  try {
    const parkingLots = await ParkingLot.find()
      .populate('createdBy', 'fullName email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: { parkingLots }
    });

  } catch (error) {
    console.error('Get parking lots error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get parking lots',
      error: error.message
    });
  }
};

// Update parking lot
const updateParkingLot = async (req, res) => {
  try {
    const parkingLot = await ParkingLot.findById(req.params.id);

    if (!parkingLot) {
      return res.status(404).json({
        success: false,
        message: 'Parking lot not found'
      });
    }

    // Update allowed fields
    const allowedUpdates = ['name', 'address', 'pricing', 'operatingHours', 'status'];
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        parkingLot[field] = req.body[field];
      }
    });

    await parkingLot.save();

    res.json({
      success: true,
      message: 'Parking lot updated successfully',
      data: { parkingLot }
    });

  } catch (error) {
    console.error('Update parking lot error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update parking lot',
      error: error.message
    });
  }
};

// Delete parking lot
const deleteParkingLot = async (req, res) => {
  try {
    const parkingLot = await ParkingLot.findById(req.params.id);

    if (!parkingLot) {
      return res.status(404).json({
        success: false,
        message: 'Parking lot not found'
      });
    }

    // Check for active reservations
    const activeReservations = await Reservation.countDocuments({
      parkingLot: req.params.id,
      status: { $in: ['confirmed', 'active'] }
    });

    if (activeReservations > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete parking lot with active reservations'
      });
    }

    await parkingLot.deleteOne();

    res.json({
      success: true,
      message: 'Parking lot deleted successfully'
    });

  } catch (error) {
    console.error('Delete parking lot error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete parking lot',
      error: error.message
    });
  }
};

module.exports = {
  createParkingLot,
  getAllParkingLotsAdmin,
  updateParkingLot,
  deleteParkingLot
};