// src/pages/admin/index.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
// Components (coming from src/Component folder)
import AdminLogin from "../Component/AdminLogin";
import AdminSidebar from "../Component/AdminSidebar";
import EmployeesManagement from "../Component/EmployeesManagement";
import ParkingReport from "../Component/ParkingReport";
import ControlPanel from "../Component/ControlPanel";

// Context (coming from src/contexts folder)
import { useAuth } from "../contexts/AuthContext";

// CSS (coming from src/styles folder)
import "../styles/AdminDashboard.css";

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('report');
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      navigate('/admin/login');
    }
  }, [isAuthenticated, user, navigate]);

  // دالة للانتقال إلى الصفحة الرئيسية
  const goToHomePage = () => {
    navigate('/');
  };

  if (!isAuthenticated || user?.role !== 'admin') {
    return <AdminLogin />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'employees':
        return <EmployeesManagement />;
      case 'control':
        return <ControlPanel />;
      case 'report':
      default:
        return <ParkingReport />;
    }
  };

  return (
    <div className="admin-dashboard">
      <AdminSidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="admin-content">
        <header className="admin-header">
          <h1>Admin Control Panel</h1>
          <div className="admin-info">
            <span>Welcome, {user?.name}</span>
            <div className="admin-actions">
              <button 
                onClick={goToHomePage} 
                className="home-button"
                title="Go to Home Page"
              >
                🏠 Home
              </button>
              <button 
                onClick={() => {
                  localStorage.removeItem('token');
                  window.location.reload();
                }}
                className="logout-button"
              >
                Logout
              </button>
            </div>
          </div>
        </header>
        {renderContent()}
      </main>
    </div>
  );
};

export default AdminDashboard;