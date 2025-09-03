import React, { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { checkoutTicket, getTicket, getSubscription, loginEmployee } from '../Services/Api';
import Spinner from '../Component/Spinner';
import '../styles/checkoutpage.css';

const CheckoutPage = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [employee, setEmployee] = useState(null);
  const [ticketId, setTicketId] = useState('');
  const [subscriptionData, setSubscriptionData] = useState(null);
  const [plateMatch, setPlateMatch] = useState(true);
  const [loginForm, setLoginForm] = useState({
    username: '',
    password: ''
  });

  // Employee login request - Correct way for React Query v5
  const loginMutation = useMutation({
    mutationFn: loginEmployee,
    onSuccess: (data) => {
      setIsLoggedIn(true);
      setEmployee(data.employee);
    }
  });

  // Ticket data request
  const ticketQuery = useQuery({
    queryKey: ['ticket', ticketId],
    queryFn: () => getTicket(ticketId),
    enabled: ticketId.length > 0,
    retry: false
  });

  // Subscription data request
  const subscriptionQuery = useQuery({
    queryKey: ['subscription', ticketQuery.data?.subscriptionId],
    queryFn: () => getSubscription(ticketQuery.data?.subscriptionId),
    enabled: !!ticketQuery.data?.subscriptionId,
    onSuccess: (data) => {
      setSubscriptionData(data);
    }
  });

  // Checkout process request
  const checkoutMutation = useMutation({
    mutationFn: (forceConvertToVisitor) => checkoutTicket(ticketId, forceConvertToVisitor),
    onSuccess: () => {
      setTicketId('');
      setSubscriptionData(null);
      setPlateMatch(true);
    }
  });

  const handleLogin = (e) => {
    e.preventDefault();
    loginMutation.mutate(loginForm);
  };

  const handleTicketSubmit = (e) => {
    e.preventDefault();
    if (ticketId.trim()) {
      ticketQuery.refetch();
    }
  };

  const handleCheckout = () => {
    checkoutMutation.mutate(!plateMatch);
  };

  const handleConvertToVisitor = () => {
    setPlateMatch(false);
  };

  if (!isLoggedIn) {
    return (
      <div className="checkout-page">
        <div className="login-container">
          <h2>Employee Login</h2>
          <form onSubmit={handleLogin} className="login-form">
            <div className="form-group">
              <label htmlFor="username">Username:</label>
              <input
                type="text"
                id="username"
                value={loginForm.username}
                onChange={(e) => setLoginForm({...loginForm, username: e.target.value})}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="password">Password:</label>
              <input
                type="password"
                id="password"
                value={loginForm.password}
                onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
                required
              />
            </div>
            <button 
              type="submit" 
              disabled={loginMutation.isPending}
              className="login-button"
            >
              {loginMutation.isPending ? <Spinner size="small" /> : 'Login'}
            </button>
            {loginMutation.isError && (
              <div className="error-message">
                Login error: {loginMutation.error.message}
              </div>
            )}
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <header className="checkout-header">
        <h1>Checkout Point - Parking Lot</h1>
        <div className="employee-info">
          <span>Welcome, {employee?.name}</span>
          <button 
            onClick={() => setIsLoggedIn(false)}
            className="logout-button"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="checkout-main">
        <form onSubmit={handleTicketSubmit} className="ticket-form">
          <div className="form-group">
            <label htmlFor="ticketId">Ticket Number:</label>
            <input
              type="text"
              id="ticketId"
              value={ticketId}
              onChange={(e) => setTicketId(e.target.value)}
              placeholder="Enter ticket number"
              required
            />
          </div>
          <button 
            type="submit" 
            disabled={ticketQuery.isLoading}
            className="submit-button"
          >
            {ticketQuery.isLoading ? <Spinner size="small" /> : 'Search for Ticket'}
          </button>
        </form>

        {ticketQuery.isError && (
          <div className="error-message">
            Error: {ticketQuery.error.response?.data?.message || 'Ticket not found'}
          </div>
        )}

        {ticketQuery.isSuccess && ticketQuery.data && (
          <div className="ticket-details">
            <h2>Ticket Details</h2>
            <div className="ticket-info">
              <p><strong>Ticket Number:</strong> {ticketQuery.data.id}</p>
              <p><strong>Gate:</strong> {ticketQuery.data.gateId}</p>
              <p><strong>Zone:</strong> {ticketQuery.data.zoneId}</p>
              <p><strong>Entry Time:</strong> {new Date(ticketQuery.data.checkinAt).toLocaleString()}</p>
              <p><strong>Duration:</strong> {ticketQuery.data.durationHours} hours</p>
              <p><strong>Total Amount:</strong> {ticketQuery.data.amount} SAR</p>
            </div>

            {ticketQuery.data.breakdown && (
              <div className="breakdown">
                <h3>Cost Breakdown</h3>
                <table className="breakdown-table">
                  <thead>
                    <tr>
                      <th>Rate Type</th>
                      <th>Hours</th>
                      <th>Rate</th>
                      <th>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ticketQuery.data.breakdown.map((item, index) => (
                      <tr key={index}>
                        <td>{item.rateMode === 'normal' ? 'Normal' : 'Special'}</td>
                        <td>{item.hours}</td>
                        <td>{item.rate} SAR/hour</td>
                        <td>{item.amount} SAR</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {ticketQuery.data.subscriptionId && (
              <div className="subscription-section">
                <h3>Subscription Information</h3>
                {subscriptionQuery.isLoading ? (
                  <p>Loading subscription information...</p>
                ) : subscriptionQuery.isError ? (
                  <p className="error-message">Error loading subscription information</p>
                ) : subscriptionData ? (
                  <div className="subscription-info">
                    <p><strong>Subscription Number:</strong> {subscriptionData.id}</p>
                    <p><strong>Car Plate:</strong> {subscriptionData.carPlate}</p>
                    <p><strong>Status:</strong> {subscriptionData.isActive ? 'Active' : 'Inactive'}</p>
                    
                    <div className="plate-verification">
                      <label>
                        <input
                          type="checkbox"
                          checked={plateMatch}
                          onChange={(e) => setPlateMatch(e.target.checked)}
                        />
                        Car plate matches
                      </label>
                      
                      {!plateMatch && (
                        <button 
                          onClick={handleConvertToVisitor}
                          className="convert-button"
                        >
                          Convert to Visitor
                        </button>
                      )}
                    </div>
                  </div>
                ) : null}
              </div>
            )}

            <div className="checkout-actions">
              <button 
                onClick={handleCheckout}
                disabled={checkoutMutation.isPending}
                className="checkout-button"
              >
                {checkoutMutation.isPending ? <Spinner size="small" /> : 'Complete Checkout'}
              </button>
            </div>

            {checkoutMutation.isError && (
              <div className="error-message">
                Checkout error: {checkoutMutation.error.message}
              </div>
            )}

            {checkoutMutation.isSuccess && (
              <div className="success-message">
                Checkout completed successfully
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default CheckoutPage;