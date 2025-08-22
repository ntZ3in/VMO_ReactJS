import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api'; // ← THAY ĐỔI: Import API thay vì mock data
import '../../styles/admin/ParkingManagement.css';

function ParkingManagement({ currentUser }) {
  const [parkingLots, setParkingLots] = useState([]); // ← THAY ĐỔI: State cho real data
  const [searchTerm, setSearchTerm] = useState('');
  const [cityFilter, setCityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [loading, setLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedParkingLot, setSelectedParkingLot] = useState(null);
  const [notification, setNotification] = useState(null); // ← THÊM: Notification state

  // ← THAY ĐỔI: Load data từ API
  useEffect(() => {
    loadParkingLots();
  }, []);

  const loadParkingLots = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await adminAPI.getAllParkingLots(token);
      
      if (response.success) {
        // Convert backend data to frontend format
        const formattedLots = response.data.parkingLots.map(lot => ({
          id: lot._id,
          name: lot.name || 'Unknown',
          address: `${lot.address?.street || 'Unknown'}, ${lot.address?.city || 'Unknown'}`,
          city: lot.address?.city || 'Unknown',
          totalSlots: lot.capacity?.total || 0,
          occupiedSlots: lot.capacity?.occupied || 0,
          hourlyRate: lot.pricing?.hourly || 0,
          revenue: 0, // TODO: Calculate from reservations
          status: lot.status || 'unknown',
          createdAt: lot.createdAt
        }));
        
        setParkingLots(formattedLots);
      }
    } catch (error) {
      console.error('❌ Load parking lots error:', error);
      setNotification({
        type: 'error',
        message: 'Failed to load parking lots'
      });
    } finally {
      setLoading(false);
    }
  };

  // ← THAY ĐỔI: Handle add parking lot với API
  const handleAddParkingLot = async (formData) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      // Convert frontend format to backend format
      const parkingData = {
        name: formData.name,
        code: formData.name.replace(/\s+/g, '').toUpperCase().substring(0, 6) + Math.floor(Math.random() * 100),
        address: {
          street: formData.address,
          city: formData.city,
          state: formData.city,
          zipCode: '00000'
        },
        capacity: {
          total: parseInt(formData.totalSlots)
        },
        pricing: {
          hourly: parseFloat(formData.hourlyRate),
          daily: parseFloat(formData.hourlyRate) * 24,
          monthly: parseFloat(formData.hourlyRate) * 24 * 30
        },
        operatingHours: {
          open: '06:00',
          close: '22:00',
          isOpen24h: false
        }
      };

      const response = await adminAPI.createParkingLot(token, parkingData);
      
      if (response.success) {
        setNotification({
          type: 'success',
          message: 'Parking lot created successfully!'
        });
        loadParkingLots(); // Reload data
        setShowAddModal(false);
      }
    } catch (error) {
      console.error('❌ Create parking lot error:', error);
      setNotification({
        type: 'error',
        message: error.message || 'Failed to create parking lot'
      });
    } finally {
      setLoading(false);
    }
  };

  // ← THAY ĐỔI: Handle update parking lot với API
  const handleUpdateParkingLot = async (lotId, updateData) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      // Convert frontend format to backend format
      const backendData = {
        name: updateData.name,
        address: {
          street: updateData.address,
          city: updateData.city
        },
        pricing: {
          hourly: parseFloat(updateData.hourlyRate)
        },
        status: updateData.status
      };

      const response = await adminAPI.updateParkingLot(token, lotId, backendData);
      
      if (response.success) {
        setNotification({
          type: 'success',
          message: 'Parking lot updated successfully!'
        });
        loadParkingLots(); // Reload data
        setShowEditModal(false);
      }
    } catch (error) {
      console.error('❌ Update parking lot error:', error);
      setNotification({
        type: 'error',
        message: error.message || 'Failed to update parking lot'
      });
    } finally {
      setLoading(false);
    }
  };

  // ← THAY ĐỔI: Handle delete parking lot với API
  const handleDeleteParkingLot = async (lotId) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      const response = await adminAPI.deleteParkingLot(token, lotId);
      
      if (response.success) {
        setNotification({
          type: 'success',
          message: 'Parking lot deleted successfully!'
        });
        loadParkingLots(); // Reload data
        setShowDeleteModal(false);
      }
    } catch (error) {
      console.error('❌ Delete parking lot error:', error);
      setNotification({
        type: 'error',
        message: error.message || 'Failed to delete parking lot'
      });
    } finally {
      setLoading(false);
    }
  };

  // ← THAY ĐỔI: Handle status toggle với API
  const handleStatusToggle = async (lotId, currentStatus) => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    await handleUpdateParkingLot(lotId, { status: newStatus });
  };

  // ← SỬA: Use parkingLots state instead of displayParkingLots
  const filteredParkingLots = parkingLots
    .filter(lot => {
      const matchesSearch = lot.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           lot.address.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCity = cityFilter === 'all' || lot.city === cityFilter;
      const matchesStatus = statusFilter === 'all' || lot.status === statusFilter;
      
      return matchesSearch && matchesCity && matchesStatus;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'city':
          return a.city.localeCompare(b.city);
        case 'totalSlots':
          return b.totalSlots - a.totalSlots;
        case 'occupiedSlots':
          return b.occupiedSlots - a.occupiedSlots;
        case 'revenue':
          return b.revenue - a.revenue;
        default:
          return 0;
      }
    });

  // ← SỬA: Use parkingLots state
  const cities = [...new Set(parkingLots.map(lot => lot.city))];

  const getParkingLotStats = () => {
    const total = parkingLots.length;
    const active = parkingLots.filter(lot => lot.status === 'active').length;
    const inactive = parkingLots.filter(lot => lot.status === 'inactive').length;
    const totalSlots = parkingLots.reduce((sum, lot) => sum + lot.totalSlots, 0);
    const occupiedSlots = parkingLots.reduce((sum, lot) => sum + lot.occupiedSlots, 0);
    const totalRevenue = parkingLots.reduce((sum, lot) => sum + lot.revenue, 0);

    return {
      total,
      active,
      inactive,
      totalSlots,
      occupiedSlots,
      availableSlots: totalSlots - occupiedSlots,
      occupancyRate: totalSlots > 0 ? Math.round((occupiedSlots / totalSlots) * 100) : 0,
      totalRevenue
    };
  };

  const stats = getParkingLotStats();

  // Handle actions
  const handleAddParkingLotAction = () => {
    setSelectedParkingLot(null);
    setShowAddModal(true);
  };

  const handleEditParkingLotAction = (parkingLot) => {
    setSelectedParkingLot(parkingLot);
    setShowEditModal(true);
  };

  const handleDeleteParkingLotAction = (parkingLot) => {
    setSelectedParkingLot(parkingLot);
    setShowDeleteModal(true);
  };

  // Format functions
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  return (
    <div className="parking-management" style={{ padding: '24px', background: '#f8fafc', minHeight: '100vh' }}>
      {/* Header */}
      <div className="parking-management-header">
        <h2>Parking Management</h2>
        {parkingLots.length > 0 && (
          <p>Manage your parking lots and monitor operations</p>
        )}
      </div>

      {/* Notification - Di chuyển lên trên */}
      {notification && (
        <div className={`notification ${notification.type}`}>
          <span>{notification.message}</span>
          <button 
            className="notification-close"
            onClick={() => setNotification(null)}
          >
            ✕
          </button>
        </div>
      )}

      {/* ← EXISTING STATS CARDS - Giữ nguyên */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">🏢</div>
          <div className="stat-content">
            <h3>{stats.total}</h3>
            <p>TOTAL PARKING LOTS</p>
            <small>+{stats.active} active</small>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">🚗</div>
          <div className="stat-content">
            <h3>{stats.totalSlots}</h3>
            <p>TOTAL PARKING SLOTS</p>
            <small>{stats.occupiedSlots} occupied</small>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <h3>{stats.occupancyRate}%</h3>
            <p>OCCUPANCY RATE</p>
            <small>{stats.availableSlots} available</small>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-content">
            <h3>{(stats.totalRevenue || 0).toLocaleString()} đ</h3>
            <p>TOTAL REVENUE</p>
            <small>This month</small>
          </div>
        </div>
      </div>

      {/* Filters Section with Add Button */}
      <div className="parking-filters">
        <div className="filter-group">
          <input
            type="text"
            placeholder="Search parking lots..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="filter-group">
          <select 
            value={cityFilter} 
            onChange={(e) => setCityFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Cities</option>
            {cities.map(city => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <select 
            value={statusFilter} 
            onChange={(e) => setStatusFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        <div className="filter-group">
          <select 
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value)}
            className="filter-select"
          >
            <option value="name">Sort By Name</option>
            <option value="city">Sort By City</option>
            <option value="totalSlots">Sort By Capacity</option>
            <option value="occupiedSlots">Sort By Occupancy</option>
            <option value="revenue">Sort By Revenue</option>
          </select>
        </div>

        <div className="header-actions">
          <div className="action-buttons">
            <button 
              className="refresh-btn"
              onClick={loadParkingLots}
              disabled={loading}
              title="Refresh data"
            >
              🔄 Refresh
            </button>
            <button 
              className="add-parking-btn"
              onClick={() => setShowAddModal(true)}
              disabled={loading}
            >
              Add Parking Lot
            </button>
          </div>
        </div>
      </div>

      {/* ← RESULTS INFO */}
      <div className="results-info">
        <p>Showing {filteredParkingLots.length} of {parkingLots.length} parking lots</p>
      </div>

      {/* ← EXISTING TABLE - Giữ nguyên */}
      {loading ? (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading parking lots...</p>
        </div>
      ) : filteredParkingLots.length === 0 ? (
        <div className="no-data-container">
          <div className="no-data-icon">🅿️</div>
          <h3>No parking lots found</h3>
          <p>Start by creating your first parking lot</p>
          <button 
            className="btn btn-primary"
            onClick={() => setShowAddModal(true)}
          >
            Create First Parking Lot
          </button>
        </div>
      ) : (
        <div className="table-container">
          <table className="parking-table">
            <thead>
              <tr>
                <th>Parking Lot Info</th>
                <th>Location</th>
                <th>Capacity</th>
                <th>Occupancy</th>
                <th>Revenue</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredParkingLots.map(lot => (
                <tr key={lot.id}>
                  <td>
                    <div className="lot-info">
                      <div className="lot-avatar">
                        {lot.name.charAt(0)}
                      </div>
                      <div>
                        <h4>{lot.name}</h4>
                        <small>ID: {lot.id}</small>
                        <br />
                        <small>Created: {new Date(lot.createdAt).toLocaleDateString()}</small>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="location-info">
                      <p>{typeof lot.address === 'string' ? lot.address : 
                          lot.address ? `${lot.address.street || ''}, ${lot.address.city || ''}`.trim() : 
                          'Unknown Location'}</p>
                      <small>{lot.city || lot.address?.city || ''}</small>
                    </div>
                  </td>
                  <td>
                    <div className="capacity-info">
                      <strong>{lot.totalSlots} slots</strong>
                      <small>{(lot.hourlyRate || 0).toLocaleString()} đ/hour</small>
                    </div>
                  </td>
                  <td>
                    <div className="occupancy-info">
                      <strong>{lot.occupiedSlots}/{lot.totalSlots}</strong>
                      <div className="occupancy-bar">
                        <div 
                          className="occupancy-fill"
                          style={{ 
                            width: `${lot.totalSlots > 0 ? (lot.occupiedSlots / lot.totalSlots) * 100 : 0}%` 
                          }}
                        ></div>
                      </div>
                      <small>{lot.totalSlots > 0 ? Math.round((lot.occupiedSlots / lot.totalSlots) * 100) : 0}%</small>
                    </div>
                  </td>
                  <td>
                    <div className="revenue-info">
                      <strong>{(lot.revenue || 0).toLocaleString()} đ</strong>
                      <small>This month</small>
                    </div>
                  </td>
                  <td>
                    <span className={`status-badge ${lot.status}`}>
                      {lot.status}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button 
                        className="btn-icon edit"
                        onClick={() => {
                          setSelectedParkingLot(lot);
                          setShowEditModal(true);
                        }}
                        title="Edit"
                      >
                        ✏️
                      </button>
                      <button 
                        className="btn-icon delete"
                        onClick={() => {
                          setSelectedParkingLot(lot);
                          setShowDeleteModal(true);
                        }}
                        title="Delete"
                      >
                        🗑️
                      </button>
                      <button 
                        className="btn-icon toggle"
                        onClick={() => handleStatusToggle(lot.id, lot.status)}
                        title={lot.status === 'active' ? 'Deactivate' : 'Activate'}
                      >
                        {lot.status === 'active' ? '⏸️' : '▶️'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ← EXISTING MODALS - Giữ nguyên */}
      {showAddModal && (
        <AddParkingLotModal
          onClose={() => setShowAddModal(false)}
          onSubmit={handleAddParkingLot}
        />
      )}

      {showEditModal && selectedParkingLot && (
        <EditParkingLotModal
          parkingLot={selectedParkingLot}
          onClose={() => setShowEditModal(false)}
          onSubmit={(data) => handleUpdateParkingLot(selectedParkingLot.id, data)}
        />
      )}

      {showDeleteModal && selectedParkingLot && (
        <DeleteParkingLotModal
          parkingLot={selectedParkingLot}
          onClose={() => setShowDeleteModal(false)}
          onConfirm={() => handleDeleteParkingLot(selectedParkingLot.id)}
        />
      )}
    </div>
  );
}

// Add Parking Lot Modal Component
function AddParkingLotModal({ onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    city: '',
    totalSlots: '',
    hourlyRate: '',
    status: 'active'
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      totalSlots: parseInt(formData.totalSlots),
      hourlyRate: parseFloat(formData.hourlyRate),
      occupiedSlots: 0,
      revenue: 0,
      createdAt: new Date().toISOString()
    });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-container">
        <div className="modal-header">
          <h2>Add New Parking Lot</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label>Parking Lot Name *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              required
            />
          </div>
          <div className="form-group">
            <label>Address *</label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({...formData, address: e.target.value})}
              required
            />
          </div>
          <div className="form-group">
            <label>City *</label>
            <input
              type="text"
              value={formData.city}
              onChange={(e) => setFormData({...formData, city: e.target.value})}
              required
            />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Total Slots *</label>
              <input
                type="number"
                min="1"
                value={formData.totalSlots}
                onChange={(e) => setFormData({...formData, totalSlots: e.target.value})}
                required
              />
            </div>
            <div className="form-group">
              <label>Hourly Rate (VND) *</label>
              <input
                type="number"
                min="0"
                step="1000"
                value={formData.hourlyRate}
                onChange={(e) => setFormData({...formData, hourlyRate: e.target.value})}
                required
              />
            </div>
          </div>
          <div className="form-group">
            <label>Status</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({...formData, status: e.target.value})}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Add Parking Lot
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Edit Parking Lot Modal Component
function EditParkingLotModal({ parkingLot, onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    name: parkingLot.name,
    address: parkingLot.address,
    city: parkingLot.city,
    totalSlots: parkingLot.totalSlots.toString(),
    hourlyRate: parkingLot.hourlyRate.toString(),
    status: parkingLot.status
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      totalSlots: parseInt(formData.totalSlots),
      hourlyRate: parseFloat(formData.hourlyRate)
    });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-container">
        <div className="modal-header">
          <h2>Edit Parking Lot</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label>Parking Lot Name *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              required
            />
          </div>
          <div className="form-group">
            <label>Address *</label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({...formData, address: e.target.value})}
              required
            />
          </div>
          <div className="form-group">
            <label>City *</label>
            <input
              type="text"
              value={formData.city}
              onChange={(e) => setFormData({...formData, city: e.target.value})}
              required
            />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Total Slots *</label>
              <input
                type="number"
                min="1"
                value={formData.totalSlots}
                onChange={(e) => setFormData({...formData, totalSlots: e.target.value})}
                required
              />
            </div>
            <div className="form-group">
              <label>Hourly Rate (VND) *</label>
              <input
                type="number"
                min="0"
                step="1000"
                value={formData.hourlyRate}
                onChange={(e) => setFormData({...formData, hourlyRate: e.target.value})}
                required
              />
            </div>
          </div>
          <div className="form-group">
            <label>Status</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({...formData, status: e.target.value})}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Update Parking Lot
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Delete Parking Lot Modal Component
function DeleteParkingLotModal({ parkingLot, onClose, onConfirm }) {
  return (
    <div className="modal-overlay">
      <div className="modal-container small">
        <div className="modal-header">
          <h2>Delete Parking Lot</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="delete-warning">
            <div className="warning-icon">⚠️</div>
            <p>Are you sure you want to delete <strong>{parkingLot.name}</strong>?</p>
            <p className="warning-text">This action cannot be undone. All data related to this parking lot will be permanently deleted.</p>
          </div>
          <div className="modal-actions">
            <button className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button className="btn-danger" onClick={onConfirm}>
              Delete Parking Lot
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ParkingManagement;