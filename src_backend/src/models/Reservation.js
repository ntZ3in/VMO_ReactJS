const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  parkingLot: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ParkingLot',
    required: true
  },
  slotId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  slotName: {
    type: String,
    required: true
  },
  vehicle: {
    licensePlate: String,
    vehicleType: String,
    brand: String,
    model: String
  },
  startTime: {
    type: Date,
    required: true
  },
  endTime: {
    type: Date,
    required: true
  },
  actualCheckIn: Date,
  actualCheckOut: Date,
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'active', 'completed', 'cancelled', 'no-show'],
    default: 'pending'
  },
  pricing: {
    hourlyRate: Number,
    totalHours: Number,
    totalAmount: Number,
    discount: { type: Number, default: 0 },
    finalAmount: Number
  },
  payment: {
    method: {
      type: String,
      enum: ['cash', 'card', 'momo', 'banking'],
      default: 'cash'
    },
    status: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending'
    },
    transactionId: String,
    paidAt: Date
  },
  notes: String
}, {
  timestamps: true
});

// Calculate total amount before saving
reservationSchema.pre('save', function(next) {
  if (this.startTime && this.endTime && this.pricing.hourlyRate) {
    const hours = Math.ceil((this.endTime - this.startTime) / (1000 * 60 * 60));
    this.pricing.totalHours = hours;
    this.pricing.totalAmount = hours * this.pricing.hourlyRate;
    this.pricing.finalAmount = this.pricing.totalAmount - (this.pricing.discount || 0);
  }
  next();
});

module.exports = mongoose.model('Reservation', reservationSchema);