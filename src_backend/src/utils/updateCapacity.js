const mongoose = require('mongoose');
const ParkingLot = require('../models/ParkingLot');
require('dotenv').config();

const updateParkingLotCapacity = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Get all parking lots
    const parkingLots = await ParkingLot.find();
    console.log(`📊 Found ${parkingLots.length} parking lots`);

    for (const lot of parkingLots) {
      // Manually trigger capacity update
      const availableSlots = lot.slots.filter(slot => slot.status === 'available').length;
      const occupiedSlots = lot.slots.filter(slot => slot.status === 'occupied').length;
      const reservedSlots = lot.slots.filter(slot => slot.status === 'reserved').length;
      
      console.log(`🏢 ${lot.name}:`);
      console.log(`   - Available: ${availableSlots}`);
      console.log(`   - Occupied: ${occupiedSlots}`);
      console.log(`   - Reserved: ${reservedSlots}`);
      console.log(`   - Total: ${lot.slots.length}`);
      
      // Update capacity
      lot.capacity.available = availableSlots;
      lot.capacity.occupied = occupiedSlots + reservedSlots;
      lot.capacity.total = lot.slots.length;
      
      await lot.save();
      console.log(`✅ Updated ${lot.name} capacity`);
    }

    console.log('🎉 All parking lots updated successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error updating capacity:', error);
    process.exit(1);
  }
};

updateParkingLotCapacity();
