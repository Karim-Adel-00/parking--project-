// src/components/admin/ParkingReport.jsx
import React, { useState, useEffect } from 'react';
import { getParkingStateReport } from "../Services/Api";
import '../styles/ParkingReport.css';

const ParkingReport = () => {
  const [report, setReport] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchParkingReport();
  }, []);

  const fetchParkingReport = async () => {
    try {
      setLoading(true);
      const data = await getParkingStateReport(); // ✅ Modified here
      setReport(data);
    } catch (err) {
      setError('Failed to load report');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading report...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="parking-report">
      <div className="report-header">
        <h2>Parking Status Report</h2>
        <button onClick={fetchParkingReport}>Refresh</button>
      </div>
      
      <div className="report-grid">
        {report.map(zone => (
          <div key={zone.id} className="zone-card">
            <h3>{zone.name}</h3>
            <div className="zone-status">
              <span className={`status ${zone.open ? 'open' : 'closed'}`}>
                {zone.open ? 'Open' : 'Closed'}
              </span>
            </div>
            <div className="zone-stats">
              <div className="stat">
                <label>Total:</label>
                <span>{zone.capacity}</span>
              </div>
              <div className="stat">
                <label>Reserved:</label>
                <span>{zone.reserved}</span>
              </div>
              <div className="stat">
                <label>Available for Visitors:</label>
                <span>{zone.availableForVisitors}</span>
              </div>
              <div className="stat">
                <label>Available for Subscribers:</label>
                <span>{zone.availableForSubscribers}</span>
              </div>
              <div className="stat">
                <label>Occupied:</label>
                <span className={zone.occupied > zone.capacity * 0.8 ? 'high' : ''}>
                  {zone.occupied}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ParkingReport;