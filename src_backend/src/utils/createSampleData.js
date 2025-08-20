const mongoose = require('mongoose');
const ParkingLot = require('../models/ParkingLot');
const User = require('../models/User');
require('dotenv').config();

const createSampleParkingLots = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    
    // Find an admin user to assign as creator
    const admin = await User.findOne({ role: 'admin' });
    if (!admin) {
      console.log('❌ No admin user found. Please create admin first.');
      return;
    }

    // Check if parking lots already exist
    const existingLots = await ParkingLot.find();
    if (existingLots.length > 0) {
      console.log('✅ Parking lots already exist:', existingLots.length);
      return;
    }

    // Create sample slots for each parking lot
    const createSlots = (count, prefix = 'A') => {
      const slots = [];
      for (let i = 1; i <= count; i++) {
        slots.push({
          slotNumber: `${prefix}${i.toString().padStart(2, '0')}`,
          slotName: `${prefix}${i.toString().padStart(2, '0')}`,
          status: Math.random() > 0.7 ? 'occupied' : 'available', // 30% occupied
          vehicleType: 'any',
          position: {
            x: (i - 1) % 10,
            y: Math.floor((i - 1) / 10),
            floor: 1
          }
        });
      }
      return slots;
    };

    // Sample parking lots data
    const sampleLots = [
      {
        name: 'Vincom Center Ba Dinh',
        code: 'VCB001',
        address: {
          street: '191 Ba Trieu Street',
          city: 'Hanoi',
          state: 'Hanoi',
          zipCode: '100000',
          country: 'Vietnam'
        },
        capacity: {
          total: 50,
          available: 35,
          occupied: 15
        },
        pricing: {
          hourly: 15000,
          daily: 200000,
          monthly: 3000000
        },
        operatingHours: {
          open: '06:00',
          close: '23:00',
          isOpen24h: false
        },
        slots: createSlots(50, 'A'),
        status: 'active',
        createdBy: admin._id
      },
      {
        name: 'Lotte Tower Hanoi',
        code: 'LTH002',
        address: {
          street: '54 Lieu Giai Street',
          city: 'Hanoi',
          state: 'Hanoi',
          zipCode: '100000',
          country: 'Vietnam'
        },
        capacity: {
          total: 100,
          available: 80,
          occupied: 20
        },
        pricing: {
          hourly: 20000,
          daily: 300000,
          monthly: 4000000
        },
        operatingHours: {
          open: '00:00',
          close: '23:59',
          isOpen24h: true
        },
        slots: createSlots(100, 'B'),
        status: 'active',
        createdBy: admin._id
      },
      {
        name: 'Times City Complex',
        code: 'TCC003',
        address: {
          street: '458 Minh Khai Street',
          city: 'Hanoi',
          state: 'Hanoi',
          zipCode: '100000',
          country: 'Vietnam'
        },
        capacity: {
          total: 80,
          available: 60,
          occupied: 20
        },
        pricing: {
          hourly: 12000,
          daily: 150000,
          monthly: 2500000
        },
        operatingHours: {
          open: '05:00',
          close: '24:00',
          isOpen24h: false
        },
        slots: createSlots(80, 'C'),
        status: 'active',
        createdBy: admin._id
      }
    ];

    // Create parking lots
    for (const lotData of sampleLots) {
      const parkingLot = new ParkingLot(lotData);
      await parkingLot.save();
      console.log(`✅ Created parking lot: ${lotData.name} with ${lotData.slots.length} slots`);
    }

    console.log('🎉 Sample parking lots created successfully!');

  } catch (error) {
    console.error('❌ Error creating sample parking lots:', error);
  } finally {
    mongoose.disconnect();
  }
};

createSampleParkingLots();
