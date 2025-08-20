import React, { useState } from 'react';
import { useVehicles } from '../../hooks/useVehicle';
import '../../styles/user/ProfilePage.css';

function ProfilePage({
  currentUser,
  onLogout,
  selectedView,
  setSelectedView,
  notification,
  onUpdateProfile,
  onBackToParkingLots
}) {
  const [formData, setFormData] = useState({
    fullName: currentUser?.fullName || '',
    phone: currentUser?.phone || '',
    newPassword: '',
    confirmPassword: ''
  });

  // Use vehicles hook instead of local state
  const {
    vehicles,
    loading: vehiclesLoading,
    error: vehiclesError,
    addVehicle,
    removeVehicle,
    setDefaultVehicle
  } = useVehicles(currentUser?.id);

  const [newVehicle, setNewVehicle] = useState({
    plate: '',
    type: 'Car'
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSaveChanges = () => {
    // Validate form data
    if (!formData.fullName) {
      alert('Please fill in all required fields');
      return;
    }

    if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
      alert('Passwords do not match');
      return;
    }

    // Call update profile function
    if (onUpdateProfile) {
      onUpdateProfile({
        ...formData,
        id: currentUser.id,
        email: currentUser.email,
        vehicles: vehicles
      });
    }

    alert('Profile updated successfully!');
  };

  const handleChangePassword = () => {
    if (!formData.newPassword || !formData.confirmPassword) {
      alert('Please enter both password fields');
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      alert('Passwords do not match');
      return;
    }

    // Handle password change
    alert('Password changed successfully!');
    setFormData(prev => ({
      ...prev,
      newPassword: '',
      confirmPassword: ''
    }));
  };

  const handleAddVehicle = async () => {
    if (!newVehicle.plate) {
      alert('Please enter vehicle registration plate');
      return;
    }

    try {
      await addVehicle({
        plate: newVehicle.plate.toUpperCase().trim(),
        type: newVehicle.type
      });
      
      setNewVehicle({ plate: '', type: 'Car' });
      alert('Vehicle added successfully!');
    } catch (error) {
      alert('Failed to add vehicle: ' + error.message);
    }
  };

  const handleSetDefaultVehicle = async (vehicleId) => {
    try {
      await setDefaultVehicle(vehicleId);
      alert('Default vehicle updated!');
    } catch (error) {
      alert('Failed to set default vehicle: ' + error.message);
    }
  };

  const handleRemoveVehicle = async (vehicleId) => {
    if (window.confirm('Are you sure you want to remove this vehicle?')) {
      try {
        await removeVehicle(vehicleId);
        alert('Vehicle removed successfully!');
      } catch (error) {
        alert('Failed to remove vehicle: ' + error.message);
      }
    }
  };

  const handleCloseDropdown = () => {};

  return (
    <div className="profile-page">
      {/* Header with back button */}
      <div className="profile-header">
        <button className="back-button" onClick={onBackToParkingLots}>
          <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1>My Profile</h1>
      </div>

      <div className="profile-content">
        {/* Left Section - Avatar and Basic Info */}
        <div className="profile-left">
          <div className="avatar-section">
            <div className="avatar-container">
              <div className="user-avatar-large">
                {/* SỬA: currentUser?.name → currentUser?.fullName */}
                <span>{currentUser?.fullName?.charAt(0) || 'U'}</span>
              </div>
              <button className="upload-btn">
                <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Upload new image
              </button>
            </div>
          </div>
        </div>

        {/* Right Section - Form */}
        <div className="profile-right">
          {/* Personal Information */}
          <div className="form-section">
            {/* SỬA: Bỏ name/surname riêng, chỉ dùng fullName */}
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) => handleInputChange('fullName', e.target.value)}
                placeholder="Full Name"
              />
            </div>

            <div className="form-group">
              <label>Phone number</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                placeholder="Phone number"
              />
            </div>

            <button className="save-changes-btn" onClick={handleSaveChanges}>
              Save Changes
            </button>
          </div>

            {/* Password Change Section */}
            <div className="form-section">
              <h3>Change your password</h3>
              <div className="form-row">
                <div className="form-group">
                  <label>New password</label>
                  <input
                    type="password"
                    value={formData.newPassword}
                    onChange={(e) => handleInputChange('newPassword', e.target.value)}
                    placeholder="New password"
                  />
                </div>
                <div className="form-group">
                  <label>Confirm new password</label>
                  <input
                    type="password"
                    value={formData.confirmPassword}
                    onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                    placeholder="Confirm new password"
                  />
                </div>
              </div>
              <button className="change-password-btn" onClick={handleChangePassword}>
                Change Password
              </button>
            </div>

            {/* Vehicles Section */}
            <div className="form-section">
              <h3>Vehicles</h3>
              <p className="section-description">Select your default vehicle registration plate</p>
              
              {vehiclesLoading ? (
                <div className="vehicles-loading">
                  <p>Loading vehicles...</p>
                </div>
              ) : vehiclesError ? (
                <div className="vehicles-error">
                  <p>Error loading vehicles: {vehiclesError}</p>
                  <button onClick={() => window.location.reload()}>Retry</button>
                </div>
              ) : (
                <>
                  <div className="vehicles-list">
                    {vehicles.length === 0 ? (
                      <div className="no-vehicles">
                        <p>No vehicles added yet.</p>
                        <p>Add your first vehicle below to start parking!</p>
                      </div>
                    ) : (
                      vehicles.map(vehicle => (
                        <div 
                          key={vehicle.id} 
                          className={`vehicle-item ${vehicle.isDefault ? 'default' : ''}`}
                        >
                          <div className="vehicle-info">
                            <span className="vehicle-plate">{vehicle.plate}</span>
                            <span className="vehicle-type">{vehicle.type}</span>
                            {vehicle.isDefault && <span className="default-badge">Default</span>}
                          </div>
                          <div className="vehicle-actions">
                            {!vehicle.isDefault && vehicles.length > 1 && (
                              <button 
                                className="set-default-btn"
                                onClick={() => handleSetDefaultVehicle(vehicle.id)}
                              >
                                Set as Default
                              </button>
                            )}
                            <button 
                              className="remove-vehicle-btn"
                              onClick={() => handleRemoveVehicle(vehicle.id)}
                            >
                              <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                              </svg>
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="add-vehicle-section">
                    <div className="form-row">
                      <div className="form-group">
                        <label>Add your vehicle's registration plate</label>
                        <input
                          type="text"
                          value={newVehicle.plate}
                          onChange={(e) => setNewVehicle(prev => ({ ...prev, plate: e.target.value }))}
                          placeholder="Enter registration plate (e.g. SK 1234 AB)"
                        />
                      </div>
                      <div className="form-group">
                        <label>Vehicle type</label>
                        <select
                          value={newVehicle.type}
                          onChange={(e) => setNewVehicle(prev => ({ ...prev, type: e.target.value }))}
                        >
                          <option value="Car">Car</option>
                          <option value="Motorcycle">Motorcycle</option>
                          <option value="Truck">Truck</option>
                          <option value="Adapted Car">Adapted Car</option>
                        </select>
                      </div>
                    </div>
                    <button className="add-vehicle-btn" onClick={handleAddVehicle}>
                      <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                      Add Vehicle
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    );
}

export default ProfilePage;