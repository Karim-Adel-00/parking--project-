import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getZonesByGate } from "../Services/Api";
import Spinner from "../Component/Spinner";
import "../styles/Gatepage.css"; 

function GatePage() {
  const { gateId } = useParams();
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [activeTab, setActiveTab] = useState("visitor"); 
  const [subscriptionId, setSubscriptionId] = useState("");

  useEffect(() => {
    setLoading(true);
    setErr("");
    getZonesByGate(gateId)
      .then((res) => setZones(Array.isArray(res.data) ? res.data : []))
      .catch((e) => setErr(e?.message || "Failed to load zones"))
      .finally(() => setLoading(false));
  }, [gateId]);

  // Simulate gate data (can be replaced with real API data)
  const gateInfo = {
    gate_1: { name: "Main Gate", location: "North" },
    gate_2: { name: "East Gate", location: "East" },
    gate_3: { name: "South Gate", location: "South" },
    gate_4: { name: "West Gate", location: "West" },
    gate_5: { name: "VIP Gate", location: "Executive Building" }
  };

  const currentGate = gateInfo[gateId] || { name: gateId, location: "Unknown" };

  return (
    <div className="gate-page">
      <div className="gate-header">
        <Link to="/" className="back-button">← Back to Gates</Link>
        <div className="gate-info">
          <h1>{currentGate.name}</h1>
          <p className="gate-location">Location: {currentGate.location}</p>
          <p className="gate-id">Gate Number: {gateId}</p>
        </div>
      </div>

      <div className="tabs-container">
        <button 
          className={`tab ${activeTab === 'visitor' ? 'active' : ''}`}
          onClick={() => setActiveTab('visitor')}
        >
          Visitor
        </button>
        <button 
          className={`tab ${activeTab === 'subscriber' ? 'active' : ''}`}
          onClick={() => setActiveTab('subscriber')}
        >
          Subscriber
        </button>
      </div>

      {activeTab === 'subscriber' && (
        <div className="subscription-section">
          <h3>Enter Subscription Number</h3>
          <div className="subscription-input">
            <input
              type="text"
              placeholder="Enter subscription number"
              value={subscriptionId}
              onChange={(e) => setSubscriptionId(e.target.value)}
              className="subscription-field"
            />
            <button className="verify-button">Verify</button>
          </div>
          <div className="subscription-examples">
            <p>Test examples: <strong>sub_001, sub_002, sub_003, sub_004, sub_005</strong></p>
          </div>
        </div>
      )}

      {loading && <Spinner />}
      {err && <div className="error-message">{err}</div>}
      
      {!loading && !err && (
        <div className="zones-container">
          <h2>Available Zones</h2>
          {zones.length === 0 ? (
            <p className="no-zones">No zones available</p>
          ) : (
            <div className="zones-grid">
              {zones.map((zone) => (
                <div key={zone.id} className={`zone-card ${zone.open ? '' : 'closed'}`}>
                  <h3 className="zone-name">{zone.name}</h3>
                  
                  <div className="zone-stats">
                    <div className="stat">
                      <span className="stat-label">Occupied:</span>
                      <span className="stat-value occupied">{zone.occupied}</span>
                    </div>
                    <div className="stat">
                      <span className="stat-label">Available:</span>
                      <span className="stat-value free">{zone.free}</span>
                    </div>
                    <div className="stat">
                      <span className="stat-label">Reserved:</span>
                      <span className="stat-value reserved">{zone.reserved}</span>
                    </div>
                  </div>

                  <div className="zone-availability">
                    <div className="availability-item">
                      <span>Available for Visitors:</span>
                      <strong>{zone.availableForVisitors}</strong>
                    </div>
                    <div className="availability-item">
                      <span>Available for Subscribers:</span>
                      <strong>{zone.availableForSubscribers}</strong>
                    </div>
                  </div>

                  <div className="zone-rates">
                    <div className="rate">
                      <span>Normal Rate:</span>
                      <strong>{zone.rateNormal} SAR/hour</strong>
                    </div>
                    <div className="rate">
                      <span>Special Rate:</span>
                      <strong className={zone.specialActive ? 'special-active' : ''}>
                        {zone.rateSpecial} SAR/hour
                      </strong>
                    </div>
                  </div>

                  <div className="zone-status">
                    <span className={`status ${zone.open ? 'open' : 'closed'}`}>
                      {zone.open ? 'Open' : 'Closed'}
                    </span>
                  </div>

                  <button 
                    className={`select-button ${!zone.open ? 'disabled' : ''}`}
                    disabled={!zone.open}
                  >
                    {zone.open ? 'Select Zone' : 'Closed'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default GatePage;