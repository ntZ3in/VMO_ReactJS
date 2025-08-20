const mongoose = require('mongoose');
const ParkingLot = require('../models/ParkingLot');
require('dotenv').config();

const addSlotsToExistingLots = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    
    // Find all parking lots
    const parkingLots = await ParkingLot.find();
    console.log(`Found ${parkingLots.length} parking lots`);

    // Create sample slots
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

    for (const lot of parkingLots) {
      console.log(`\n🏢 Parking lot: ${lot.name}`);
      console.log(`📊 Current slots count: ${lot.slots?.length || 0}`);
      
      if (!lot.slots || lot.slots.length === 0) {
        // Add slots if none exist
        const slotCount = lot.capacity?.total || 50;
        const prefix = lot.code?.charAt(lot.code.length - 1) || 'A';
        
        lot.slots = createSlots(slotCount, prefix);
        lot.capacity = {
          total: slotCount,
          available: lot.slots.filter(s => s.status === 'available').length,
          occupied: lot.slots.filter(s => s.status === 'occupied').length
        };
        
        await lot.save();
        console.log(`✅ Added ${lot.slots.length} slots to ${lot.name}`);
      } else {
        console.log(`✅ Already has ${lot.slots.length} slots`);
      }
    }

    console.log('\n🎉 Slots update completed!');

  } catch (error) {
    console.error('❌ Error updating slots:', error);
  } finally {
    mongoose.disconnect();
  }
};

addSlotsToExistingLots();
