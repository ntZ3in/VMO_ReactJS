import React, { useState } from 'react';
import '../../styles/admin/UserManagement.css';

function UserManagement({ userList, onUpdateUserStatus, onUpdateUserRole, currentUser }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [loading, setLoading] = useState(false);

  // Debug logging
  console.log('🔍 UserManagement - userList:', userList);
  console.log('🔍 UserManagement - userList length:', userList?.length);
  console.log('🔍 UserManagement - currentUser:', currentUser);

  // Filter users based on search and filters
  const filteredUsers = (userList || [])
    .filter(user => {
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch = (user.fullName || user.name || '').toLowerCase().includes(searchLower) ||
                           (user.email || '').toLowerCase().includes(searchLower) ||
                           (user.username || '').toLowerCase().includes(searchLower);
      
      const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
      const matchesRole = roleFilter === 'all' || user.role === roleFilter;
      
      return matchesSearch && matchesStatus && matchesRole;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return (a.fullName || a.name || '').localeCompare(b.fullName || b.name || '');
        case 'email':
          return (a.email || '').localeCompare(b.email || '');
        case 'role':
          return (a.role || '').localeCompare(b.role || '');
        case 'status':
          return (a.status || '').localeCompare(b.status || '');
        case 'createdAt':
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        default:
          return 0;
      }
    });

  const handleStatusChange = async (userId, newStatus) => {
    if (userId === currentUser?.id) {
      alert('You cannot change your own status');
      return;
    }
    
    setLoading(true);
    try {
      await onUpdateUserStatus(userId, newStatus);
    } catch (error) {
      console.error('Error updating user status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    if (userId === currentUser?.id) {
      alert('You cannot change your own role');
      return;
    }
    
    setLoading(true);
    try {
      await onUpdateUserRole(userId, newRole);
    } catch (error) {
      console.error('Error updating user role:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown';
    try {
      return new Date(dateString).toLocaleDateString('vi-VN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return 'Invalid date';
    }
  };

  const getUserStats = () => {
    if (!userList || !Array.isArray(userList)) {
      return { total: 0, active: 0, inactive: 0, admins: 0, users: 0 };
    }
    
    const total = userList.length;
    const active = userList.filter(user => user.status === 'active').length;
    const inactive = userList.filter(user => user.status === 'inactive').length;
    const admins = userList.filter(user => user.role === 'admin').length;
    const users = userList.filter(user => user.role === 'user').length;
    
    return { total, active, inactive, admins, users };
  };

  const stats = getUserStats();

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setRoleFilter('all');
    setSortBy('name');
  };

  return (
    <div className="user-management">

      {/* Stats Cards */}
      <div className="user-stats">
        <div className="stat-card">
          <div className="stat-number">{stats.total}</div>
          <div className="stat-label">Total Users</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.active}</div>
          <div className="stat-label">Active Users</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.inactive}</div>
          <div className="stat-label">Inactive Users</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.admins}</div>
          <div className="stat-label">Administrators</div>
        </div>
      </div>

      {/* Filters */}
      <div className="user-filters">
        <div className="filter-group">
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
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
            value={roleFilter} 
            onChange={(e) => setRoleFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Roles</option>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        <div className="filter-group">
          <select 
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value)}
            className="filter-select"
          >
            <option value="name">Sort by Name</option>
            <option value="email">Sort by Email</option>
            <option value="role">Sort by Role</option>
            <option value="status">Sort by Status</option>
            <option value="createdAt">Sort by Date</option>
          </select>
        </div>

        <button onClick={clearFilters} className="clear-filters-btn">
          Clear Filters
        </button>
      </div>

      {/* Users Table */}
      <div className="users-table-container">
        {!userList || userList.length === 0 ? (
          <div className="no-users">
            <p>Loading users... If this persists, there may be no users in the system.</p>
            <p>Debug info: userList = {JSON.stringify(userList)}</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="no-users">
            <p>No users found matching your criteria.</p>
            <p>Total users available: {userList.length}</p>
          </div>
        ) : (
          <table className="users-table">
            <thead>
              <tr>
                <th>User Info</th>
                <th>Contact</th>
                <th>Role</th>
                <th>Status</th>
                <th>Vehicles</th>
                <th>Created Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(user => (
                <tr key={user._id || user.id} className={(user._id || user.id) === currentUser?.id ? 'current-user' : ''}>
                  <td>
                    <div className="user-info">
                      <div className="user-avatar">
                        {(user.fullName || user.name || user.username || 'U').charAt(0).toUpperCase()}
                      </div>
                      <div className="user-details">
                        <div className="user-name">{user.fullName || user.name || 'Unknown'}</div>
                        <div className="user-username">@{user.username || 'unknown'}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="contact-info">
                      <div className="email">{user.email || 'No email'}</div>
                      <div className="phone">{user.phone || 'No phone'}</div>
                    </div>
                  </td>
                  <td>
                    <select 
                      value={user.role || 'user'}
                      onChange={(e) => handleRoleChange(user._id || user.id, e.target.value)}
                      disabled={loading || (user._id || user.id) === currentUser?.id}
                      className={`role-select ${user.role || 'user'}`}
                    >
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td>
                    <span className={`status-badge ${user.status || 'active'}`}>
                      {user.status || 'active'}
                    </span>
                  </td>
                  <td>
                    <div className="vehicles-info">
                      <span className="vehicle-count">
                        {user.vehicles?.length || 0} vehicle{user.vehicles?.length === 1 ? '' : 's'}
                      </span>
                    </div>
                  </td>
                  <td>
                    <span className="created-date">{formatDate(user.createdAt)}</span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        onClick={() => handleStatusChange(
                          user._id || user.id, 
                          user.status === 'active' ? 'inactive' : 'active'
                        )}
                        disabled={loading || (user._id || user.id) === currentUser?.id}
                        className={`status-toggle-btn ${user.status === 'active' ? 'deactivate' : 'activate'}`}
                      >
                        {user.status === 'active' ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Results Info */}
      <div className="results-info">
        Showing {filteredUsers.length} of {userList.length} users
      </div>
    </div>
  );
}

export default UserManagement;