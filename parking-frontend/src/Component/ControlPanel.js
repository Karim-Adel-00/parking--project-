// src/components/admin/ControlPanel.jsx
import React, { useState, useEffect } from "react";
import {
  getZonesByGate,
  updateZoneStatus,
  updateCategoryRates,
  getRushHours,
  addRushHours,
  deleteRushHours
} from "../Services/Api";
import "../styles/ControlPanel.css";

const ControlPanel = () => {
  const [zones, setZones] = useState([]);
  const [categories, setCategories] = useState([]);
  const [rushHours, setRushHours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [showAddRushHour, setShowAddRushHour] = useState(false);
  const [newRushHour, setNewRushHour] = useState({
    weekDay: "0",
    from: "08:00",
    to: "10:00"
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setMessage("");
      
      // ✅ جلب بيانات المناطق
      const zonesResponse = await getZonesByGate(1);
      const zonesData = zonesResponse.data;
      setZones(zonesData);

      // ✅ بناء الفئات من بيانات المناطق
      const categoryMap = {};
      zonesData.forEach(zone => {
        if (!categoryMap[zone.categoryId]) {
          categoryMap[zone.categoryId] = {
            id: zone.categoryId,
            name: `Category ${zone.categoryId}`,
            rateNormal: zone.rateNormal || 0,
            rateSpecial: zone.rateSpecial || 0
          };
        }
      });
      
      setCategories(Object.values(categoryMap));

      // ✅ جلب ساعات الذروة
      await fetchRushHours();

    } catch (error) {
      console.error("Fetch error:", error);
      setMessage("Failed to load data. Please check server connection.");
    } finally {
      setLoading(false);
    }
  };

  const fetchRushHours = async () => {
    try {
      const rushResponse = await getRushHours();
      setRushHours(rushResponse.data || []);
    } catch (rushError) {
      console.warn("Could not load rush hours:", rushError);
      setRushHours([]);
    }
  };

  const toggleZoneStatus = async (zoneId, currentStatus) => {
    try {
      await updateZoneStatus(zoneId, !currentStatus);
      setZones(
        zones.map((zone) =>
          zone.id === zoneId ? { ...zone, open: !currentStatus } : zone
        )
      );
      setMessage("Zone status updated successfully");
      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      setMessage("Failed to update zone status");
      setTimeout(() => setMessage(""), 3000);
    }
  };

  const updateCategoryRate = async (categoryId, newRate, rateType = 'normal') => {
    try {
      const category = categories.find(c => c.id === categoryId);
      if (!category) {
        setMessage("Category not found");
        return;
      }
      
      const rates = {
        rateNormal: rateType === 'normal' ? newRate : category.rateNormal,
        rateSpecial: rateType === 'special' ? newRate : category.rateSpecial
      };
      
      await updateCategoryRates(categoryId, rates);
      setMessage("Price updated successfully");
      setTimeout(() => setMessage(""), 3000);
      
      // تحديث الحالة المحلية
      setCategories(categories.map(cat => 
        cat.id === categoryId 
          ? { 
              ...cat, 
              rateNormal: rates.rateNormal,
              rateSpecial: rates.rateSpecial
            } 
          : cat
      ));
    } catch (error) {
      setMessage("Failed to update price");
      setTimeout(() => setMessage(""), 3000);
    }
  };

  const handleAddRushHour = async () => {
    try {
      // تحويل weekDay إلى رقم
      const rushHourToSend = {
        ...newRushHour,
        weekDay: parseInt(newRushHour.weekDay)
      };
      
      await addRushHours(rushHourToSend);
      setMessage("Rush hour added successfully");
      setShowAddRushHour(false);
      setNewRushHour({
        weekDay: "0",
        from: "08:00",
        to: "10:00"
      });
      await fetchRushHours(); // Refresh the list
      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      console.error("Error adding rush hour:", error);
      setMessage("Failed to add rush hour: " + (error.response?.data?.message || error.message));
      setTimeout(() => setMessage(""), 5000);
    }
  };

  const handleDeleteRushHour = async (id) => {
    try {
      await deleteRushHours(id);
      setMessage("Rush hour deleted successfully");
      await fetchRushHours(); // Refresh the list
      setTimeout(() => setMessage(""), 3000);
    } catch (error) {
      setMessage("Failed to delete rush hour");
      setTimeout(() => setMessage(""), 3000);
    }
  };

  const weekDays = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday"
  ];

  if (loading) return <div className="loading">Loading control panel data...</div>;

  return (
    <div className="control-panel">
      <h2>Control Panel</h2>

      {message && (
        <div className={`message ${message.includes("Failed") ? "error" : "success"}`}>
          {message}
        </div>
      )}

      {/* ✅ إدارة المناطق */}
      <div className="control-section">
        <h3>Zones Management</h3>
        <div className="zones-list">
          {zones.length > 0 ? (
            zones.map((zone, index) => (
              <div key={zone.id || index} className="zone-item">
                <span>{zone.name} ({zone.open ? "Open" : "Closed"})</span>
                <button
                  className={zone.open ? "btn-close" : "btn-open"}
                  onClick={() => toggleZoneStatus(zone.id, zone.open)}
                >
                  {zone.open ? "Close" : "Open"}
                </button>
              </div>
            ))
          ) : (
            <p>No zones available</p>
          )}
        </div>
      </div>

      {/* ✅ إدارة الأسعار */}
      <div className="control-section">
        <h3>Pricing Management</h3>
        <div className="categories-list">
          {categories.length > 0 ? (
            categories.map((category, index) => (
              <div key={category.id || index} className="category-item">
                <span>{category.name}</span>
                <div className="rate-inputs">
                  <div className="rate-input-group">
                    <label>Normal Rate:</label>
                    <input
                      type="number"
                      value={category.rateNormal}
                      onChange={(e) => 
                        updateCategoryRate(category.id, parseFloat(e.target.value || 0), 'normal')
                      }
                    />
                  </div>
                  <div className="rate-input-group">
                    <label>Special Rate:</label>
                    <input
                      type="number"
                      value={category.rateSpecial}
                      onChange={(e) => 
                        updateCategoryRate(category.id, parseFloat(e.target.value || 0), 'special')
                      }
                    />
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p>No categories available</p>
          )}
        </div>
      </div>

      {/* ✅ إدارة ساعات الذروة */}
      <div className="control-section">
        <h3>Rush Hours Management</h3>
        
        {showAddRushHour ? (
          <div className="add-rush-hour-form">
            <h4>Add New Rush Hour</h4>
            <div className="form-group">
              <label>Day of Week:</label>
              <select
                value={newRushHour.weekDay}
                onChange={(e) => setNewRushHour({...newRushHour, weekDay: e.target.value})}
              >
                {weekDays.map((day, index) => (
                  <option key={index} value={index}>{day}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>From:</label>
              <input
                type="time"
                value={newRushHour.from}
                onChange={(e) => setNewRushHour({...newRushHour, from: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label>To:</label>
              <input
                type="time"
                value={newRushHour.to}
                onChange={(e) => setNewRushHour({...newRushHour, to: e.target.value})}
              />
            </div>
            <div className="form-actions">
              <button className="btn-primary" onClick={handleAddRushHour}>
                Add Rush Hour
              </button>
              <button className="btn-secondary" onClick={() => setShowAddRushHour(false)}>
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button 
            className="add-rush-hour-btn"
            onClick={() => setShowAddRushHour(true)}
          >
            Add Rush Hour
          </button>
        )}
        
        {rushHours.length > 0 ? (
          <div className="rush-hours-list">
            <h4>Current Rush Hours</h4>
            {rushHours.map((rush, index) => (
              <div key={rush.id || index} className="rush-hour-item">
                <span>
                  {weekDays[rush.weekDay]}: {rush.from} - {rush.to}
                </span>
                <button
                  className="btn-delete"
                  onClick={() => handleDeleteRushHour(rush.id)}
                  title="Delete rush hour"
                >
                  🗑️ Delete
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p>No rush hours defined</p>
        )}
      </div>
    </div>
  );
};

export default ControlPanel;