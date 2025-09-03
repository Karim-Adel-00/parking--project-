// src/App.js
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';
import React from "react";
import { AuthProvider } from "./contexts/AuthContext";
import GatePage from "./pages/Gatepage";
import CheckoutPage from "./pages/checkoutpage"; 
import AdminDashboard from "./pages/Admin"; 
import Spinner from "./Component/Spinner";
import { getGates } from "./Services/Api";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

// Create QueryClient
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 1,
    },
  },
});

// NavigationLink component with active state
const NavigationLink = ({ to, children, icon }) => {
  const location = useLocation();
  const isActive = location.pathname === to;
  
  return (
    <Link 
      to={to} 
      style={{
        ...linkStyle,
        border: isActive ? '2px solid white' : '2px solid transparent',
        backgroundColor: isActive ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
        fontWeight: isActive ? '600' : '500'
      }}
    >
      {icon} {children}
    </Link>
  );
};

//  Home Page
function Home() {
  const [gates, setGates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    setLoading(true);
    setErr("");
    getGates()
      .then((res) => {
        setTimeout(() => {
          setGates(Array.isArray(res.data) ? res.data : []);
          setLoading(false);
        }, 500);
      })
      .catch((e) => {
        setErr(e?.message || "Failed to load gates");
        setLoading(false);
      });
  }, []);

  return (
    <div style={{ padding: 20 }}>
      {/* Navigation Bar */}
      <nav style={{
        marginBottom: 30,
        padding: '15px 20px',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: 12,
        boxShadow: '0 4px 15px rgba(0,0,0,0.15)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ 
          color: 'white', 
          fontWeight: 'bold', 
          fontSize: '22px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}>
          <span>Parking Management System</span>
        </div>
        <div style={{ display: 'flex', gap: '15px' }}>
          <NavigationLink to="/" >Gates</NavigationLink>
          <NavigationLink to="/checkpoint" >Checkout Point</NavigationLink>
          <NavigationLink to="/admin" >Control Panel</NavigationLink>
        </div>
      </nav>
      
      <h1 style={{ color: '#2c3e50', marginBottom: '10px' }}>Car Parking Management System</h1>
      <h2 style={{ color: '#7f8c8d', marginBottom: '30px', fontWeight: 'normal' }}>Available Gates</h2>
      
      {loading && <Spinner />}
      {err && <p style={{ color: "red", padding: '15px', backgroundColor: '#ffe6e6', borderRadius: '5px' }}>{err}</p>}
      
      {!loading && !err && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
          {gates.length === 0 ? (
            <div style={{ 
              textAlign: 'center', 
              padding: '40px', 
              backgroundColor: '#f8f9fa', 
              borderRadius: '8px',
              gridColumn: '1 / -1'
            }}>
              <p style={{ color: '#6c757d', fontSize: '18px' }}>No gates available at the moment</p>
            </div>
          ) : (
            gates.map((gate) => (
              <div key={gate.id} style={gateCardStyle}>
                <h3 style={{ color: '#2c3e50', marginBottom: '10px' }}>{gate.name}</h3>
                <p style={{ color: '#7f8c8d', marginBottom: '15px' }}>{gate.location}</p>
                <Link 
                  to={`/gate/${gate.id}`}
                  style={btnStyle}
                >
                  Enter Gate
                </Link>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

// 🌟 Styles
const linkStyle = {
  color: 'white',
  textDecoration: 'none',
  padding: '10px 20px',
  borderRadius: '6px',
  transition: 'all 0.3s ease',
  fontWeight: '500'
};

const gateCardStyle = {
  border: '1px solid #e0e0e0',
  borderRadius: 12,
  padding: 20,
  textAlign: 'center',
  backgroundColor: 'white',
  boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
  transition: 'transform 0.2s ease, box-shadow 0.2s ease'
};

const btnStyle = {
  display: 'inline-block',
  padding: '10px 20px',
  backgroundColor: '#007bff',
  color: 'white',
  textDecoration: 'none',
  borderRadius: 6,
  marginTop: 10,
  transition: 'background-color 0.3s ease'
};

// ✨ Main App
function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/gate/:gateId" element={<GatePage />} />
            <Route path="/checkpoint" element={<CheckoutPage />} />
            <Route path="/admin/*" element={<AdminDashboard />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;