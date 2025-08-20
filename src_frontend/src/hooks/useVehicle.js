import { useState, useEffect } from 'react';

// Mock vehicle data - in real app this would come from API
const mockVehicles = [
  { id: 1, userId: 2, plate: 'HN 1234 AB', type: 'Car', isDefault: true },
  { id: 2, userId: 2, plate: 'HN 5678 CD', type: 'Motorcycle', isDefault: false },
  { id: 3, userId: 3, plate: 'SG 9999 XY', type: 'Car', isDefault: true },
  { id: 4, userId: 5, plate: 'DN 1111 ZZ', type: 'Truck', isDefault: true }
];

export const useVehicles = (userId) => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load vehicles for user
  useEffect(() => {
    if (!userId) {
      setVehicles([]);
      setLoading(false);
      return;
    }

    // Simulate API call delay
    const loadVehicles = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Get user's vehicles from mock data
        const userVehicles = mockVehicles.filter(vehicle => vehicle.userId === userId);
        setVehicles(userVehicles);
      } catch (err) {
        setError('Failed to load vehicles');
        console.error('Error loading vehicles:', err);
      } finally {
        setLoading(false);
      }
    };

    loadVehicles();
  }, [userId]);

  // Add new vehicle
  const addVehicle = async (vehicleData) => {
    if (!userId) {
      throw new Error('User ID is required');
    }

    try {
      setLoading(true);
      setError(null);

      // Validate input
      if (!vehicleData.plate || !vehicleData.type) {
        throw new Error('Plate and type are required');
      }

      // Check for duplicate plates
      const existingVehicle = vehicles.find(v => 
        v.plate.toLowerCase() === vehicleData.plate.toLowerCase()
      );
      
      if (existingVehicle) {
        throw new Error('Vehicle with this plate already exists');
      }

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 300));

      const newVehicle = {
        id: Date.now(), // Generate unique ID
        userId: userId,
        plate: vehicleData.plate.toUpperCase().trim(),
        type: vehicleData.type,
        isDefault: vehicles.length === 0 // First vehicle is default
      };

      // Update local state
      setVehicles(prev => [...prev, newVehicle]);
      
      // Update mock data (in real app, this would be API call)
      mockVehicles.push(newVehicle);

      return newVehicle;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Remove vehicle
  const removeVehicle = async (vehicleId) => {
    try {
      setLoading(true);
      setError(null);

      // Find vehicle to remove
      const vehicleToRemove = vehicles.find(v => v.id === vehicleId);
      if (!vehicleToRemove) {
        throw new Error('Vehicle not found');
      }

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 300));

      // Update local state
      const updatedVehicles = vehicles.filter(v => v.id !== vehicleId);
      
      // If removed vehicle was default and there are other vehicles, make first one default
      if (vehicleToRemove.isDefault && updatedVehicles.length > 0) {
        updatedVehicles[0].isDefault = true;
        
        // Update mock data
        const mockIndex = mockVehicles.findIndex(v => v.id === updatedVehicles[0].id);
        if (mockIndex !== -1) {
          mockVehicles[mockIndex].isDefault = true;
        }
      }

      setVehicles(updatedVehicles);
      
      // Remove from mock data
      const mockVehicleIndex = mockVehicles.findIndex(v => v.id === vehicleId);
      if (mockVehicleIndex !== -1) {
        mockVehicles.splice(mockVehicleIndex, 1);
      }

    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Set default vehicle
  const setDefaultVehicle = async (vehicleId) => {
    try {
      setLoading(true);
      setError(null);

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 300));

      // Update vehicles - set all to non-default, then set selected as default
      const updatedVehicles = vehicles.map(v => ({
        ...v,
        isDefault: v.id === vehicleId
      }));

      setVehicles(updatedVehicles);
      
      // Update mock data
      const userVehicleIndices = mockVehicles
        .map((v, index) => v.userId === userId ? index : -1)
        .filter(index => index !== -1);

      userVehicleIndices.forEach(index => {
        mockVehicles[index].isDefault = mockVehicles[index].id === vehicleId;
      });

    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    vehicles,
    loading,
    error,
    addVehicle,
    removeVehicle,
    setDefaultVehicle
  };
};