const mongoose = require('mongoose');

const slotSchema = new mongoose.Schema({
  slotNumber: {
    type: String,
    required: true
  },
  slotName: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['available', 'occupied', 'reserved', 'maintenance'],
    default: 'available'
  },
  vehicleType: {
    type: String,
    enum: ['car', 'motorcycle', 'truck', 'any'],
    default: 'any'
  },
  position: {
    x: Number,
    y: Number,
    floor: { type: Number, default: 1 }
  }
}, { _id: true });

const parkingLotSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true
  },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: { type: String, default: 'Vietnam' }
  },
  capacity: {
    total: { type: Number, required: true },
    available: { type: Number, default: 0 },
    occupied: { type: Number, default: 0 }
  },
  pricing: {
    hourly: { type: Number, default: 5000 },
    daily: { type: Number, default: 100000 },
    monthly: { type: Number, default: 2000000 }
  },
  operatingHours: {
    open: { type: String, default: '06:00' },
    close: { type: String, default: '22:00' },
    isOpen24h: { type: Boolean, default: false }
  },
  slots: [slotSchema],
  status: {
    type: String,
    enum: ['active', 'inactive', 'maintenance'],
    default: 'active'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Update capacity when slots change
parkingLotSchema.pre('save', function(next) {
  this.capacity.available = this.slots.filter(slot => slot.status === 'available').length;
  this.capacity.occupied = this.slots.filter(slot => slot.status === 'occupied').length;
  next();
});

module.exports = mongoose.model('ParkingLot', parkingLotSchema);