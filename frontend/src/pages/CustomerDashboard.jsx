import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../context/AuthContext';
import { useAuth } from '../context/AuthContext';
import { Wallet, Plus, Calendar, ShieldCheck, CheckCircle2, XCircle, AlertTriangle, Camera, Upload, User as UserIcon, RefreshCw } from 'lucide-react';

const CustomerDashboard = () => {
  const { user, refreshUser, topUpWallet, updateProfile } = useAuth();
  const location = useLocation();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [topUpAmount, setTopUpAmount] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  
  // Tab State
  const [activeTab, setActiveTab] = useState('bookings');

  // Camera & File States for Profile Picture
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const videoRef = useRef(null);

  // Form State
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profileLicense, setProfileLicense] = useState(user?.licenseNumber || '');
  const [profilePic, setProfilePic] = useState(user?.profilePicture || '');
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');

  const fetchBookings = async () => {
    try {
      const response = await api.get('/bookings');
      setBookings(response.data);
    } catch (err) {
      console.error('Failed to load user bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  // Proactively check if redirected with a new booking or tab selection request
  useEffect(() => {
    if (location.state?.newBookingId) {
      setSuccessMessage("Your reservation was submitted! Please click 'Pay Now' below to confirm booking.");
      setActiveTab('bookings');
      // Clear location state to prevent repeating the message
      window.history.replaceState({}, document.title);
    } else if (location.state?.activeTab) {
      setActiveTab(location.state.activeTab);
      // Clear location state
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  // Sync profile editing inputs when user loads
  useEffect(() => {
    if (user) {
      setProfileName(user.name || '');
      setProfileLicense(user.licenseNumber || '');
      setProfilePic(user.profilePicture || '');
    }
  }, [user]);

  const handleTopUp = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const amt = parseFloat(topUpAmount);
    if (isNaN(amt) || amt <= 0) {
      setErrorMessage('Please enter a valid top-up amount');
      return;
    }

    const result = await topUpWallet(amt);
    if (result.success) {
      setSuccessMessage(`Successfully added ₹${amt.toLocaleString('en-IN')} to your simulated wallet!`);
      setTopUpAmount('');
      refreshUser();
    } else {
      setErrorMessage(result.message);
    }
  };

  const handleQuickTopUp = async (amount) => {
    setErrorMessage('');
    setSuccessMessage('');
    const result = await topUpWallet(amount);
    if (result.success) {
      setSuccessMessage(`Successfully added ₹${amount.toLocaleString('en-IN')} to your simulated wallet!`);
      refreshUser();
    } else {
      setErrorMessage(result.message);
    }
  };

  const handleUpdateProfile = async (e) => {
    if (e) e.preventDefault();
    setProfileSuccess('');
    setProfileError('');

    if (!profileName.trim()) {
      setProfileError('Name cannot be empty');
      return;
    }

    try {
      const result = await updateProfile({
        name: profileName,
        licenseNumber: profileLicense,
        profilePicture: profilePic
      });

      if (result.success) {
        setProfileSuccess('✨ Renter profile successfully updated!');
        setTimeout(() => setProfileSuccess(''), 4000);
        refreshUser();
      } else {
        setProfileError(result.message || 'Failed to update profile.');
      }
    } catch (err) {
      setProfileError('An unexpected error occurred.');
    }
  };

  const handlePay = async (bookingId) => {
    setErrorMessage('');
    setSuccessMessage('');
    try {
      await api.post(`/bookings/${bookingId}/pay`);
      setSuccessMessage('💰 Payment successful! Your booking is now CONFIRMED.');
      fetchBookings();
      refreshUser();
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Payment failed.');
    }
  };

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking? If already paid, you will receive a 100% refund.')) {
      return;
    }

    setErrorMessage('');
    setSuccessMessage('');
    try {
      await api.post(`/bookings/${bookingId}/cancel`);
      setSuccessMessage('✅ Booking cancelled successfully. Refund credited if applicable.');
      fetchBookings();
      refreshUser();
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Cancellation failed.');
    }
  };

  const handleComplete = async (bookingId) => {
    if (!window.confirm('Return vehicle now and complete your rental trip?')) {
      return;
    }

    setErrorMessage('');
    setSuccessMessage('');
    try {
      await api.post(`/bookings/${bookingId}/complete`);
      setSuccessMessage('🚗 Vehicle returned successfully! Thank you for renting with DriveEase.');
      fetchBookings();
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Return failed.');
    }
  };

  // Profile Picture File Upload Handler
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setProfileError("File size exceeds 2MB. Please use a smaller picture.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePic(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Webcam API Integration for Live Capture
  const startCamera = async () => {
    setCameraError('');
    setCameraActive(true);
    try {
      setTimeout(async () => {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 320, height: 320, facingMode: 'user' }
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
      }, 100);
    } catch (err) {
      setCameraError('Unable to access webcam. Please verify camera permissions.');
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = 300;
      canvas.height = 300;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(videoRef.current, 0, 0, 300, 300);
      const dataUrl = canvas.toDataURL('image/jpeg');
      setProfilePic(dataUrl);
      stopCamera();
    }
  };

  const avatarPresets = [
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
    "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150",
    "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150",
    "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150"
  ];

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '150px 0' }}>
        <div className="animate-spin" style={{
          width: '40px',
          height: '40px',
          border: '4px solid var(--neon-cyan)',
          borderTopColor: 'transparent',
          borderRadius: '50%'
        }} />
      </div>
    );
  }

  return (
    <div style={{ padding: '40px 5%', maxWidth: '1450px', margin: '0 auto' }} className="animate-fade-in">
      
      {/* Welcome Banner Card */}
      <div className="glass-card" style={{
        padding: '30px 40px',
        marginBottom: '35px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '24px',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute',
          top: '-50%',
          right: '-10%',
          width: '300px',
          height: '300px',
          background: 'radial-gradient(circle, var(--neon-cyan-glow) 0%, transparent 70%)',
          pointerEvents: 'none'
        }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', zIndex: 1 }}>
          {user.profilePicture ? (
            <img
              src={user.profilePicture}
              alt={user.name}
              style={{
                width: '80px',
                height: '80px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '3px solid var(--neon-cyan)',
                boxShadow: '0 0 16px var(--neon-cyan-glow)'
              }}
            />
          ) : (
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--neon-cyan), var(--neon-violet))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#070913',
              fontSize: '2rem',
              fontWeight: 800
            }}>
              {user.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '4px' }}>Welcome back, {user.name}!</h1>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
              <span className="badge badge-confirmed" style={{ fontSize: '0.75rem' }}>
                Verified Motorist
              </span>
              {user.licenseNumber && (
                <span className="badge badge-available" style={{ fontSize: '0.75rem', textTransform: 'none' }}>
                  License: {user.licenseNumber}
                </span>
              )}
              <button
                onClick={() => setActiveTab('profile')}
                className="btn btn-secondary"
                style={{ 
                  padding: '4px 10px', 
                  fontSize: '0.7rem', 
                  borderRadius: '6px',
                  border: '1px solid var(--neon-cyan)',
                  color: 'var(--neon-cyan)',
                  fontWeight: 'bold',
                  background: 'rgba(244, 63, 94, 0.05)',
                  cursor: 'pointer'
                }}
              >
                ⚙️ Edit Profile
              </button>
            </div>
          </div>
        </div>

        <div style={{ zIndex: 1, textAlign: 'right' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Simulation Balance</span>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--neon-cyan)' }}>
            ₹{user.balance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </h2>
        </div>
      </div>

      {/* Dynamic Alerts */}
      {successMessage && (
        <div className="animate-fade-in" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          background: 'rgba(16, 185, 129, 0.1)',
          border: '1px solid rgba(16, 185, 129, 0.3)',
          padding: '16px 20px',
          borderRadius: '12px',
          color: 'var(--emerald)',
          fontSize: '0.95rem',
          marginBottom: '25px'
        }}>
          <CheckCircle2 size={18} />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="animate-fade-in" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          background: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          padding: '16px 20px',
          borderRadius: '12px',
          color: 'var(--rose)',
          fontSize: '0.95rem',
          marginBottom: '25px'
        }}>
          <AlertTriangle size={18} />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Tab Navigation System */}
      <div style={{
        display: 'flex',
        gap: '12px',
        borderBottom: '1px solid var(--border-glass)',
        paddingBottom: '16px',
        marginBottom: '30px'
      }}>
        <button
          onClick={() => setActiveTab('bookings')}
          className={`tab-nav-btn ${activeTab === 'bookings' ? 'active' : ''}`}
        >
          <Calendar size={18} />
          <span>Trips & Reservations</span>
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`tab-nav-btn ${activeTab === 'profile' ? 'active' : ''}`}
        >
          <UserIcon size={18} />
          <span>Motorist Profile Portal</span>
        </button>

        <button
          onClick={() => setActiveTab('wallet')}
          className={`tab-nav-btn ${activeTab === 'wallet' ? 'active' : ''}`}
        >
          <Wallet size={18} />
          <span>Simulated Wallet Hub</span>
        </button>
      </div>

      {/* Tab Panels */}
      <div className="animate-fade-in">
        
        {/* TAB 1: BOOKINGS & TRIPS */}
        {activeTab === 'bookings' && (
          <div className="glass-card" style={{ padding: '30px' }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '24px', fontFamily: 'var(--font-display)' }}>My Reservation History</h2>
            
            {bookings.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
                <Calendar size={48} style={{ marginBottom: '16px', opacity: 0.5, color: 'var(--neon-cyan)' }} />
                <h4 style={{ color: 'var(--text-secondary)', marginBottom: '8px' }}>No Rentals Reserved Yet</h4>
                <p style={{ fontSize: '0.9rem' }}>Browse our premium fleet and book your ideal drive today!</p>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '850px' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-glass)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      <th style={{ padding: '16px' }}>Vehicle Info</th>
                      <th style={{ padding: '16px' }}>Pickup Date</th>
                      <th style={{ padding: '16px' }}>Return Date</th>
                      <th style={{ padding: '16px' }}>Total Price</th>
                      <th style={{ padding: '16px' }}>Status</th>
                      <th style={{ padding: '16px', textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((booking) => (
                      <tr key={booking.id} style={{ borderBottom: '1px solid var(--border-glass)', fontSize: '0.92rem' }} className="animate-fade-in">
                        
                        <td style={{ padding: '16px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <img
                              src={booking.car.imageUrl || 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=500'}
                              alt={booking.car.make}
                              style={{ width: '70px', height: '45px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--border-glass)' }}
                            />
                            <div>
                              <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                                {booking.car.make} {booking.car.model}
                              </p>
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                Plate: {booking.car.plateNumber} | 📍 Hub: {booking.car.location}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td style={{ padding: '16px', color: 'var(--text-primary)' }}>{booking.startDate}</td>
                        <td style={{ padding: '16px', color: 'var(--text-primary)' }}>{booking.endDate}</td>

                        <td style={{ padding: '16px', fontWeight: 700, color: 'var(--neon-cyan)' }}>
                          ₹{booking.totalPrice.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>

                        <td style={{ padding: '16px' }}>
                          <span className={`badge badge-${booking.status.toLowerCase()}`}>
                            {booking.status}
                          </span>
                        </td>

                        <td style={{ padding: '16px', textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: '8px', justifyContent: 'flex-end' }}>
                            {booking.status === 'PENDING' && (
                              <>
                                <button
                                  onClick={() => handlePay(booking.id)}
                                  className="btn btn-primary"
                                  style={{ padding: '6px 14px', fontSize: '0.8rem', borderRadius: '6px' }}
                                >
                                  Pay Now
                                </button>
                                <button
                                  onClick={() => handleCancel(booking.id)}
                                  className="btn btn-danger"
                                  style={{ padding: '6px 14px', fontSize: '0.8rem', borderRadius: '6px' }}
                                >
                                  Cancel
                                </button>
                              </>
                            )}

                            {booking.status === 'CONFIRMED' && (
                              <button
                                  onClick={() => handleCancel(booking.id)}
                                  className="btn btn-danger"
                                  style={{ padding: '6px 14px', fontSize: '0.8rem', borderRadius: '6px' }}
                              >
                                Cancel (Refund)
                              </button>
                            )}

                            {booking.status === 'ACTIVE' && (
                              <button
                                onClick={() => handleComplete(booking.id)}
                                className="btn"
                                style={{
                                  background: 'rgba(16, 185, 129, 0.15)',
                                  border: '1px solid rgba(16, 185, 129, 0.3)',
                                  color: 'var(--emerald)',
                                  padding: '6px 14px',
                                  fontSize: '0.8rem',
                                  borderRadius: '6px'
                                }}
                              >
                                Return Vehicle
                              </button>
                            )}

                            {booking.status === 'COMPLETED' && (
                              <span style={{ fontSize: '0.8rem', color: 'var(--emerald)', fontWeight: 600 }}>
                                Trip Completed ✅
                              </span>
                            )}

                            {booking.status === 'CANCELLED' && (
                              <span style={{ fontSize: '0.8rem', color: 'var(--rose)' }}>
                                Cancelled
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: MOTORIST PROFILE PORTAL */}
        {activeTab === 'profile' && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
            gap: '40px',
            alignItems: 'start'
          }}>
            {/* Left Column: Visual Driver License Card */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Premium Role Switcher Glass Card */}
              <div className="glass-card" style={{
                padding: '24px',
                background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.04), rgba(244, 63, 94, 0.04))',
                border: '1px solid rgba(245, 158, 11, 0.15)',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                position: 'relative',
                overflow: 'hidden'
              }}>
                <div style={{
                  position: 'absolute',
                  top: '-40%',
                  right: '-10%',
                  width: '120px',
                  height: '120px',
                  background: 'radial-gradient(circle, var(--neon-violet-glow) 0%, transparent 65%)',
                  pointerEvents: 'none'
                }} />
                <div>
                  <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '4px' }}>
                    Switch Account Mode
                  </h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>
                    Toggle your active role to <strong>Fleeter (Manage Vehicles)</strong>. Your wallet balance and active profile settings will persist.
                  </p>
                </div>
                <button
                  onClick={async () => {
                    if (window.confirm("Switch account to Fleeter (Administrator) mode?")) {
                      navigator.geolocation.getCurrentPosition(
                        async (position) => {
                          const { latitude, longitude } = position.coords;
                          const res = await updateProfile({
                            role: 'ROLE_ADMIN',
                            latitude,
                            longitude
                          });
                          if (res.success) {
                            window.location.href = '/admin-dashboard';
                          } else {
                            alert('Failed to switch role: ' + res.message);
                          }
                        },
                        async (err) => {
                          alert('Location coordinates are required to switch account mode. Please allow location access.');
                        }
                      );
                    }
                  }}
                  className="btn btn-primary"
                  style={{
                    background: 'linear-gradient(135deg, var(--neon-violet), var(--neon-cyan))',
                    color: 'var(--bg-deep-space)',
                    fontSize: '0.85rem',
                    padding: '10px 16px',
                    width: '100%'
                  }}
                >
                  🔁 Switch to Fleeter Profile
                </button>
              </div>

              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '4px' }}>
                Your Virtual Driver Identity Card
              </h3>

              <div className="license-card">
                {/* Hologram Circle */}
                <div style={{
                  position: 'absolute',
                  top: '15px',
                  right: '15px',
                  width: '35px',
                  height: '35px',
                  borderRadius: '50%',
                  background: 'linear-gradient(45deg, #00ffff, #ff00ff, #ffff00)',
                  opacity: 0.6,
                  boxShadow: '0 0 10px rgba(255,255,255,0.4)',
                  animation: 'spin 10s linear infinite'
                }} />

                <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                  {/* Active Photo on License */}
                  {profilePic ? (
                    <img
                      src={profilePic}
                      alt="Driver Portrait"
                      style={{
                        width: '100px',
                        height: '110px',
                        borderRadius: '12px',
                        objectFit: 'cover',
                        border: '2px solid var(--neon-cyan)',
                        background: 'var(--bg-deep-space)'
                      }}
                    />
                  ) : (
                    <div style={{
                      width: '100px',
                      height: '110px',
                      borderRadius: '12px',
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px dashed var(--border-glass)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--text-muted)'
                    }}>
                      <UserIcon size={32} />
                    </div>
                  )}

                  {/* License Fields */}
                  <div style={{ flex: 1 }}>
                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', letterSpacing: '0.05em' }}>
                      Driver License Authority
                    </span>
                    <h4 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--neon-cyan)', letterSpacing: '-0.02em', marginBottom: '8px' }}>
                      DRIVE-EASE INDIA
                    </h4>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <div>
                        <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block' }}>Name</span>
                        <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>{profileName || user.name}</span>
                      </div>

                      <div>
                        <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block' }}>License No.</span>
                        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--neon-violet)', fontFamily: 'monospace' }}>
                          {profileLicense || 'NOT PROVIDED'}
                        </span>
                      </div>

                      <div style={{ marginTop: '4px' }}>
                        <span className="badge badge-active" style={{ fontSize: '0.6rem', padding: '2px 8px' }}>
                          ACTIVE DRIVER
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="glass-card" style={{ padding: '20px', background: 'rgba(255, 255, 255, 0.01)' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>
                  Why verify motorist details?
                </span>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                  In accordance with regional regulations across India, our hubs in Palakol, Bhimavaram, Narsapuram, and Penugonda require a valid driving license format before checking out vehicles.
                </p>
              </div>
            </div>

            {/* Right Column: Update Motorist Form */}
            <div className="glass-card" style={{ padding: '30px' }}>
              <h3 style={{ fontSize: '1.3rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <UserIcon size={20} color="var(--neon-violet)" />
                <span>Configure Profile Info</span>
              </h3>

              {profileSuccess && (
                <div className="animate-fade-in" style={{
                  background: 'rgba(16, 185, 129, 0.1)',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  padding: '12px',
                  borderRadius: '10px',
                  color: 'var(--emerald)',
                  fontSize: '0.9rem',
                  marginBottom: '20px'
                }}>
                  {profileSuccess}
                </div>
              )}

              {profileError && (
                <div className="animate-fade-in" style={{
                  background: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  padding: '12px',
                  borderRadius: '10px',
                  color: 'var(--rose)',
                  fontSize: '0.9rem',
                  marginBottom: '20px'
                }}>
                  {profileError}
                </div>
              )}

              <form onSubmit={handleUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Full Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. John Doe"
                    className="form-input"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Driving License Number *</label>
                  <input
                    type="text"
                    placeholder="e.g. LIC-987-DLN"
                    className="form-input"
                    value={profileLicense}
                    onChange={(e) => setProfileLicense(e.target.value)}
                    required
                  />
                </div>

                {/* REAL-TIME PHOTO INPUTS */}
                <div className="glass-card" style={{ padding: '16px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-glass)', margin: 0 }}>
                  <label className="form-label" style={{ marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>Profile Picture Portrait</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--neon-cyan)' }}>Real-Time Capture Available</span>
                  </label>

                  {/* Preset Avatar Selection Grid */}
                  <div style={{ marginBottom: '16px' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>
                      Select a Premium Preset:
                    </span>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '8px' }}>
                      {avatarPresets.map((preset, index) => (
                        <img
                          key={index}
                          src={preset}
                          alt={`Preset ${index + 1}`}
                          onClick={() => { stopCamera(); setProfilePic(preset); }}
                          style={{
                            width: '100%',
                            height: 'auto',
                            aspectRatio: '1',
                            borderRadius: '50%',
                            objectFit: 'cover',
                            cursor: 'pointer',
                            border: profilePic === preset ? '3px solid var(--neon-cyan)' : '1px solid var(--border-glass)',
                            boxShadow: profilePic === preset ? '0 0 10px var(--neon-cyan-glow)' : 'none',
                            transition: 'var(--transition-smooth)'
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Real-time Capture and File Upload Row */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '12px' }}>
                    
                    {/* Live Camera Feed Container */}
                    {cameraActive && (
                      <div className="animate-fade-in" style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '10px',
                        background: 'var(--bg-deep-space)',
                        padding: '12px',
                        borderRadius: '12px',
                        border: '1px solid var(--border-glass)'
                      }}>
                        <video
                          ref={videoRef}
                          style={{
                            width: '100%',
                            maxWidth: '220px',
                            height: 'auto',
                            aspectRatio: '1',
                            borderRadius: '50%',
                            objectFit: 'cover',
                            border: '2px solid var(--neon-violet)'
                          }}
                        />
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            type="button"
                            onClick={capturePhoto}
                            className="btn btn-primary"
                            style={{ padding: '6px 12px', fontSize: '0.8rem', borderRadius: '8px' }}
                          >
                            📸 Snapshot
                          </button>
                          <button
                            type="button"
                            onClick={stopCamera}
                            className="btn btn-danger"
                            style={{ padding: '6px 12px', fontSize: '0.8rem', borderRadius: '8px' }}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}

                    {cameraError && (
                      <p style={{ fontSize: '0.75rem', color: 'var(--rose)' }}>{cameraError}</p>
                    )}

                    {/* Camera Trigger Buttons */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      <button
                        type="button"
                        onClick={cameraActive ? stopCamera : startCamera}
                        className="btn btn-secondary"
                        style={{ padding: '10px', fontSize: '0.85rem', borderRadius: '8px', display: 'flex', gap: '6px', justifyContent: 'center' }}
                      >
                        <Camera size={16} color="var(--neon-cyan)" />
                        <span>{cameraActive ? 'Close Camera' : 'Camera Capture'}</span>
                      </button>

                      <label
                        className="btn btn-secondary"
                        style={{ padding: '10px', fontSize: '0.85rem', borderRadius: '8px', display: 'flex', gap: '6px', justifyContent: 'center', cursor: 'pointer', margin: 0 }}
                      >
                        <Upload size={16} color="var(--neon-violet)" />
                        <span>Upload Picture</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileUpload}
                          style={{ display: 'none' }}
                        />
                      </label>
                    </div>

                    {/* Fallback Image URL Input */}
                    <div style={{ marginTop: '6px' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                        Or Paste Image Web URL:
                      </span>
                      <input
                        type="url"
                        placeholder="https://images.unsplash.com/..."
                        className="form-input"
                        value={profilePic}
                        onChange={(e) => { stopCamera(); setProfilePic(e.target.value); }}
                        style={{ fontSize: '0.85rem', padding: '10px' }}
                      />
                    </div>

                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ width: '100%', padding: '12px', marginTop: '10px' }}
                >
                  Save Motorist Profile
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 3: WALLET HUB */}
        {activeTab === 'wallet' && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
            gap: '40px',
            alignItems: 'start'
          }}>
            {/* Left Column: Premium 3D Linear Gradient Wallet Graphic */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '4px' }}>
                Your Simulated DriveEase Premium Renter Card
              </h3>

              <div className="wallet-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className="card-chip" />
                  <span style={{ fontSize: '1.1rem', fontWeight: 900, color: '#ffffff', fontStyle: 'italic', letterSpacing: '0.05em' }}>
                    DriveEase Platinum
                  </span>
                </div>

                <div>
                  <span style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.65)', textTransform: 'uppercase', letterSpacing: '0.1em', display: 'block', marginBottom: '4px' }}>
                    Simulated Balance
                  </span>
                  <h1 style={{ fontSize: '2.2rem', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.02em', textShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>
                    ₹{user.balance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </h1>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                  <div>
                    <span style={{ fontSize: '0.6rem', color: 'rgba(255, 255, 255, 0.5)', textTransform: 'uppercase', display: 'block' }}>Card Holder</span>
                    <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#ffffff' }}>{user.name}</span>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.6rem', color: 'rgba(255, 255, 255, 0.5)', textTransform: 'uppercase', display: 'block' }}>Expiry</span>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#ffffff', fontFamily: 'monospace' }}>12 / 30</span>
                  </div>
                </div>
              </div>

              <div className="glass-card" style={{ padding: '20px', background: 'rgba(255, 255, 255, 0.01)' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 600 }}>
                  About Simulated Fuel & Charging Wallets
                </span>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                  All fuel and EV charging costs, as well as rental payments, are deducted directly from your virtual DriveEase balance. You can instantly top up your wallet with our instant digital sandbox.
                </p>
              </div>
            </div>

            {/* Right Column: Wallet Recharge Form */}
            <div className="glass-card" style={{ padding: '30px' }}>
              <h3 style={{ fontSize: '1.3rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Wallet size={20} color="var(--neon-cyan)" />
                <span>Simulated Wallet Recharge</span>
              </h3>

              {/* Quick Recharge Presets */}
              <div style={{ marginBottom: '24px' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '12px', fontWeight: 500 }}>
                  Quick Sandboxed Deposit Buttons:
                </span>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                  <button
                    onClick={() => handleQuickTopUp(1000)}
                    className="btn btn-secondary"
                    style={{ padding: '12px', fontSize: '0.9rem', borderRadius: '10px', border: '1px solid var(--neon-cyan)' }}
                  >
                    + ₹1,000
                  </button>
                  <button
                    onClick={() => handleQuickTopUp(5000)}
                    className="btn btn-secondary"
                    style={{ padding: '12px', fontSize: '0.9rem', borderRadius: '10px', border: '1px solid var(--neon-cyan)' }}
                  >
                    + ₹5,000
                  </button>
                  <button
                    onClick={() => handleQuickTopUp(10000)}
                    className="btn btn-secondary"
                    style={{ padding: '12px', fontSize: '0.9rem', borderRadius: '10px', border: '1px solid var(--neon-cyan)' }}
                  >
                    + ₹10,000
                  </button>
                </div>
              </div>

              {/* Custom Top Up Form */}
              <form onSubmit={handleTopUp} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Or Custom Top-Up Amount (₹)</label>
                  <div style={{ position: 'relative' }}>
                    <span style={{
                      position: 'absolute',
                      left: '14px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      fontWeight: 700,
                      color: 'var(--neon-cyan)'
                    }}>₹</span>
                    <input
                      type="number"
                      placeholder="e.g. 15000"
                      className="form-input"
                      value={topUpAmount}
                      onChange={(e) => setTopUpAmount(e.target.value)}
                      style={{ paddingLeft: '32px' }}
                      required
                    />
                  </div>
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px', marginTop: '4px' }}>
                  <Plus size={18} /> Top-Up Simulated Balance
                </button>
              </form>
            </div>
          </div>
        )}

      </div>

    </div>
  );
};

export default CustomerDashboard;
