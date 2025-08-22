import React from 'react';
import "../../styles/layout/AdminSidebar.css";

function AdminSidebar({ selectedView, setSelectedView }) {
  const adminMenuItems = [
    {
      id: 'dashboard',
      label: 'Statistics',
      icon: (
        <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24">
          <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z"/>
        </svg>
      )
    },
    {
      id: 'users',
      label: 'User Management',
      icon: (
        <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24">
          <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
        </svg>
      )
    },
    {
      id: 'parking',
      label: 'Parking Management',
      icon: (
        <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24">
          <path d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
        </svg>
      )
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: (
        <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24">
          <path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
        </svg>
      )
    },
  ];

  return (
    <div className="admin-sidebar">
      {/* <div className="admin-sidebar-header">
        <div className="admin-brand">
          <div className="admin-logo">
            <span className="logo-text">VMO</span>
          </div>
          <div className="admin-badge">
            <span>ADMIN</span>
          </div>
        </div>
      </div> */}
      
      <nav className="admin-sidebar-nav">
        <ul className="admin-nav-list">
          {adminMenuItems.map((item) => (
            <li key={item.id} className="admin-nav-item">
              <button
                className={`admin-nav-link ${selectedView === item.id ? 'active' : ''}`}
                onClick={() => setSelectedView(item.id)}
              >
                <span className="admin-nav-icon">{item.icon}</span>
                <span className="admin-nav-text">{item.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {/* Quick Stats Widget */}
      {/* <div className="admin-sidebar-footer">
        <div className="quick-stats">
          <div className="quick-stat-item">
            <div className="stat-icon">
              <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24">
                <path d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
            </div>
            <div className="stat-text">
              <div className="stat-label">System Status</div>
              <div className="stat-value online">Online</div>
            </div>
          </div>
        </div>
      </div> */}
    </div>
  );
}

export default AdminSidebar;