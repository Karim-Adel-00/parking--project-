// src/components/admin/AdminSidebar.jsx
import React from 'react';
import '../styles/AdminSidebar.css';

const AdminSidebar = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'report', label: 'Reports', icon: '📊' },
    { id: 'employees', label: 'Employees Management', icon: '👥' },
    { id: 'control', label: 'Control Panel', icon: '⚙️' }
  ];

  return (
    <div className="admin-sidebar">
      <div className="sidebar-header">
        <h2>Control Panel</h2>
      </div>
      
      <nav className="sidebar-nav">
        <ul>
          {menuItems.map(item => (
            <li key={item.id} className={activeTab === item.id ? 'active' : ''}>
              <button
                onClick={() => setActiveTab(item.id)}
                className="nav-item"
              >
                <span className="nav-icon">{item.icon}</span>
                <span className="nav-label">{item.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>
      
      <div className="sidebar-footer">
        <p>Parking Management System</p>
      </div>
    </div>
  );
};

export default AdminSidebar;