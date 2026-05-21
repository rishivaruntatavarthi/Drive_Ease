import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { api, useAuth } from '../context/AuthContext';
import { Plus, Car, Trash2, Calendar, TrendingUp, ShieldCheck, CheckCircle2, AlertTriangle, Eye, Camera, Upload } from 'lucide-react';

const AdminDashboard = () => {
  const { user, updateProfile } = useAuth();
  const routeLocation = useLocation();

  const [cars, setCars] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Profile Settings Form States
  const [showSettings, setShowSettings] = useState(false);
  const [adminName, setAdminName] = useState(user?.name || '');
  const [adminPic, setAdminPic] = useState(user?.profilePicture || '');
  const [adminLicense, setAdminLicense] = useState(user?.licenseNumber || '');
  const [settingsSuccess, setSettingsSuccess] = useState('');

  // Settings Webcam states
  const [settingsCameraActive, setSettingsCameraActive] = useState(false);
  const [settingsCameraError, setSettingsCameraError] = useState('');
  const settingsVideoRef = useRef(null);

  const avatarPresets = [
    "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150",
    "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150",
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
    "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150",
    "https://images.unsplash.com/photo-1628157582853-a796fa650a6a?w=150",
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150"
  ];

  // Sync state when user profile changes
  useEffect(() => {
    if (user) {
      setAdminName(user.name || '');
      setAdminPic(user.profilePicture || '');
      setAdminLicense(user.licenseNumber || '');
    }
  }, [user]);

  // Handle profile settings open request from navigation state
  useEffect(() => {
    if (routeLocation.state?.openProfile && user) {
      setAdminName(user.name || '');
      setAdminPic(user.profilePicture || '');
      setAdminLicense(user.licenseNumber || '');
      setShowSettings(true);
      // Clear location state
      window.history.replaceState({}, document.title);
    }
  }, [routeLocation, user]);
  
  // Success & Error Messaging
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Add Car Form States
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');
  const [plateNumber, setPlateNumber] = useState('');
  const [priceOption, setPriceOption] = useState('3500'); // Default preset rate
  const [pricePerDay, setPricePerDay] = useState('3500'); // Actual rate
  const [category, setCategory] = useState('SEDAN');
  const [carLocation, setCarLocation] = useState('Palakol');
  const [imageUrl, setImageUrl] = useState('');

  // Webcam & File States for Vehicle Image
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const videoRef = useRef(null);

  // File Upload Handler
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 3 * 1024 * 1024) {
        setErrorMessage("File size exceeds 3MB. Please use a smaller vehicle picture.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageUrl(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Webcam API for Live Vehicle Capture
  const startCamera = async () => {
    setCameraError('');
    setCameraActive(true);
    try {
      setTimeout(async () => {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 480, height: 320, facingMode: 'environment' }
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
      }, 100);
    } catch (err) {
      setCameraError('Unable to access camera. Please verify device permissions.');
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
      canvas.width = 640;
      canvas.height = 400;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(videoRef.current, 0, 0, 640, 400);
      const dataUrl = canvas.toDataURL('image/jpeg');
      setImageUrl(dataUrl);
      stopCamera();
    }
  };

  // Settings Profile Photo Helper Handlers
  const startSettingsCamera = async () => {
    setSettingsCameraError('');
    setSettingsCameraActive(true);
    try {
      setTimeout(async () => {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 320, height: 320, facingMode: 'user' }
        });
        if (settingsVideoRef.current) {
          settingsVideoRef.current.srcObject = stream;
          settingsVideoRef.current.play();
        }
      }, 100);
    } catch (err) {
      setSettingsCameraError('Unable to access front camera. Please verify device permissions.');
      setSettingsCameraActive(false);
    }
  };

  const stopSettingsCamera = () => {
    if (settingsVideoRef.current && settingsVideoRef.current.srcObject) {
      const tracks = settingsVideoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      settingsVideoRef.current.srcObject = null;
    }
    setSettingsCameraActive(false);
  };

  const captureSettingsPhoto = () => {
    if (settingsVideoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = 300;
      canvas.height = 300;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(settingsVideoRef.current, 0, 0, 300, 300);
      const dataUrl = canvas.toDataURL('image/jpeg');
      setAdminPic(dataUrl);
      stopSettingsCamera();
    }
  };

  const handleSettingsFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("File size exceeds 2MB. Please use a smaller profile picture.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setAdminPic(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };


  const fetchData = async () => {
    try {
      const carsResponse = await api.get('/cars');
      setCars(carsResponse.data);

      const bookingsResponse = await api.get('/bookings');
      setBookings(bookingsResponse.data);
    } catch (err) {
      console.error('Failed to load admin telemetry data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddCar = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!make || !model || !year || !plateNumber || !pricePerDay) {
      setErrorMessage('Please fill in all required fields');
      return;
    }

    const rate = parseFloat(pricePerDay);
    if (isNaN(rate) || rate < 300) {
      setErrorMessage('Daily rate must be a valid positive price of at least ₹300.');
      return;
    }

    if (rate < 1000) {
      if (!window.confirm(`The entered price ₹${rate} is under the standard ₹1,000/day benchmark for luxury cars. Are you sure you want to register this rate?`)) {
        return;
      }
    }

    try {
      await api.post('/cars', {
        make,
        model,
        year: parseInt(year),
        plateNumber,
        pricePerDay: parseFloat(pricePerDay),
        category,
        location: carLocation,
        imageUrl: imageUrl || undefined
      });

      setSuccessMessage('🚗 Successfully added new car to fleet catalog!');
      
      // Reset Form fields
      setMake('');
      setModel('');
      setYear('');
      setPlateNumber('');
      setPriceOption('3500');
      setPricePerDay('3500');
      setCategory('SEDAN');
      setCarLocation('Palakol');
      setImageUrl('');

      fetchData();
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to create vehicle.');
    }
  };

  const handleUpdateStatus = async (carId, nextStatus) => {
    setErrorMessage('');
    setSuccessMessage('');
    try {
      // Fetch car details first
      const car = cars.find((c) => c.id === carId);
      await api.put(`/cars/${carId}`, {
        ...car,
        status: nextStatus
      });
      setSuccessMessage(`✅ Car status updated to ${nextStatus}.`);
      fetchData();
    } catch (err) {
      setErrorMessage('Failed to update car status.');
    }
  };

  const handleDeleteCar = async (carId) => {
    if (!window.confirm('Delete this car? This will remove it permanently.')) {
      return;
    }

    setErrorMessage('');
    setSuccessMessage('');
    try {
      await api.delete(`/cars/${carId}`);
      setSuccessMessage('🗑️ Car successfully removed from fleet catalog.');
      fetchData();
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Delete failed.');
    }
  };

  const handleActivateBooking = async (bookingId) => {
    setErrorMessage('');
    setSuccessMessage('');
    try {
      await api.post(`/bookings/${bookingId}/activate`);
      setSuccessMessage('🔑 Rental keys handed over! Booking is now ACTIVE.');
      fetchData();
    } catch (err) {
      setErrorMessage('Failed to activate rental.');
    }
  };

  const handleCompleteBooking = async (bookingId) => {
    setErrorMessage('');
    setSuccessMessage('');
    try {
      await api.post(`/bookings/${bookingId}/complete`);
      setSuccessMessage('🚗 Vehicle returned and marked AVAILABLE again.');
      fetchData();
    } catch (err) {
      setErrorMessage('Failed to complete rental.');
    }
  };

  // Telemetry Metric Computations
  const totalFleetSize = cars.length;
  const activeRentals = cars.filter((c) => c.status === 'RENTED').length;
  const inMaintenance = cars.filter((c) => c.status === 'MAINTENANCE').length;
  
  const grossRevenue = bookings
    .filter((b) => b.status === 'CONFIRMED' || b.status === 'ACTIVE' || b.status === 'COMPLETED')
    .reduce((sum, b) => sum + b.totalPrice, 0);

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
    <div style={{ padding: '40px 5%', maxWidth: '1600px', margin: '0 auto' }} className="animate-fade-in">
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', marginBottom: '30px' }}>
        <div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800 }}>Fleet Operations Dashboard</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Monitor rental telemetry, configure inventory, and oversee active checkouts
          </p>
        </div>

        {/* Premium Profile & Role Switcher Block */}
        {user && (
          <div className="glass-card" style={{
            padding: '16px 24px',
            background: 'linear-gradient(135deg, rgba(244, 63, 94, 0.03), rgba(245, 158, 11, 0.03))',
            border: '1px solid var(--border-glass)',
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            borderRadius: '16px'
          }}>
            {user.profilePicture ? (
              <img
                src={user.profilePicture}
                alt="Profile"
                style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--neon-cyan)' }}
              />
            ) : (
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.05)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-muted)'
              }}>
                <Car size={24} />
              </div>
            )}
            <div>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 800, margin: 0 }}>{user.name}</h4>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>
                Fleeter Manager | 📍 Hub Staff
              </span>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  onClick={async () => {
                    if (window.confirm("Switch account to Customer mode?")) {
                      navigator.geolocation.getCurrentPosition(
                        async (position) => {
                          const { latitude, longitude } = position.coords;
                          const res = await updateProfile({
                            role: 'ROLE_CUSTOMER',
                            latitude,
                            longitude
                          });
                          if (res.success) {
                            window.location.href = '/';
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
                    background: 'linear-gradient(135deg, var(--neon-cyan), var(--neon-violet))',
                    color: 'var(--bg-deep-space)',
                    padding: '4px 8px',
                    fontSize: '0.7rem',
                    borderRadius: '6px'
                  }}
                >
                  🔁 Switch to Renting
                </button>
                <button
                  onClick={() => {
                    setAdminName(user?.name || '');
                    setAdminPic(user?.profilePicture || '');
                    setAdminLicense(user?.licenseNumber || '');
                    setShowSettings(true);
                  }}
                  className="btn btn-secondary"
                  style={{ 
                    padding: '4px 10px', 
                    fontSize: '0.7rem', 
                    borderRadius: '6px',
                    border: '1px solid var(--neon-cyan)',
                    color: 'var(--neon-cyan)',
                    fontWeight: 'bold',
                    background: 'rgba(244, 63, 94, 0.05)'
                  }}
                >
                  ⚙️ Edit Profile
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Fleeter Profile Settings Modal */}
      {showSettings && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(7, 9, 19, 0.7)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 999,
          padding: '20px'
        }} className="animate-fade-in">
          <div className="glass-card" style={{ width: '500px', maxWidth: '100%', padding: '30px', position: 'relative', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '20px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>✨ Edit Profile & Manager Settings</span>
            </h3>
            
            {settingsSuccess && (
              <div style={{
                background: 'rgba(16, 185, 129, 0.1)',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                color: 'var(--emerald)',
                padding: '10px 14px',
                borderRadius: '8px',
                fontSize: '0.85rem',
                marginBottom: '16px'
              }}>
                {settingsSuccess}
              </div>
            )}

            <form onSubmit={async (e) => {
              e.preventDefault();
              setSettingsSuccess('');
              stopSettingsCamera();
              const res = await updateProfile({
                name: adminName,
                licenseNumber: adminLicense,
                profilePicture: adminPic
              });
              if (res.success) {
                setSettingsSuccess('✨ Profile successfully updated!');
                setTimeout(() => {
                  setSettingsSuccess('');
                  setShowSettings(false);
                }, 1500);
              } else {
                alert('Update failed: ' + res.message);
              }
            }} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Full Name *</label>
                <input
                  type="text"
                  className="form-input"
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Driving License Number *</label>
                <input
                  type="text"
                  placeholder="e.g. LIC-123-ADM"
                  className="form-input"
                  value={adminLicense}
                  onChange={(e) => setAdminLicense(e.target.value)}
                  required
                />
              </div>

              {/* Read-Only Wallet Indicator */}
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Simulated Wallet Balance</label>
                <input
                  type="text"
                  className="form-input"
                  value={`₹${user.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`}
                  disabled
                  style={{ fontWeight: 'bold', color: 'var(--emerald)' }}
                />
              </div>

              {/* Profile Photo Portal */}
              <div className="glass-card" style={{ padding: '16px', background: 'rgba(0,0,0,0.15)', border: '1px solid var(--border-glass)', margin: 0 }}>
                <label className="form-label" style={{ marginBottom: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>Manager Profile Portrait</span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--neon-cyan)', fontWeight: 600 }}>Webcam Capture Ready</span>
                </label>

                {/* Preset Avatar Selection Grid */}
                <div style={{ marginBottom: '12px' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                    Select a Luxury Preset Avatar:
                  </span>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '6px' }}>
                    {avatarPresets.map((preset, index) => (
                      <img
                        key={index}
                        src={preset}
                        alt={`Preset ${index + 1}`}
                        onClick={() => { stopSettingsCamera(); setAdminPic(preset); }}
                        style={{
                          width: '100%',
                          height: 'auto',
                          aspectRatio: '1',
                          borderRadius: '50%',
                          objectFit: 'cover',
                          cursor: 'pointer',
                          border: adminPic === preset ? '2px solid var(--neon-cyan)' : '1px solid var(--border-glass)',
                          boxShadow: adminPic === preset ? '0 0 8px var(--neon-cyan-glow)' : 'none',
                          transition: 'var(--transition-smooth)'
                        }}
                      />
                    ))}
                  </div>
                </div>

                {/* webcam user capture block */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px' }}>
                  
                  {settingsCameraActive && (
                    <div className="animate-fade-in" style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '8px',
                      background: 'var(--bg-deep-space)',
                      padding: '10px',
                      borderRadius: '10px',
                      border: '1px solid var(--border-glass)'
                    }}>
                      <video
                        ref={settingsVideoRef}
                        style={{
                          width: '120px',
                          height: '120px',
                          borderRadius: '50%',
                          objectFit: 'cover',
                          border: '2px solid var(--neon-violet)'
                        }}
                      />
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          type="button"
                          onClick={captureSettingsPhoto}
                          className="btn btn-primary"
                          style={{ padding: '4px 10px', fontSize: '0.75rem', borderRadius: '6px' }}
                        >
                          📸 Capture
                        </button>
                        <button
                          type="button"
                          onClick={stopSettingsCamera}
                          className="btn btn-danger"
                          style={{ padding: '4px 10px', fontSize: '0.75rem', borderRadius: '6px' }}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  {settingsCameraError && (
                    <p style={{ fontSize: '0.75rem', color: 'var(--rose)' }}>{settingsCameraError}</p>
                  )}

                  {/* Settings modal camera upload controllers */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={settingsCameraActive ? stopSettingsCamera : startSettingsCamera}
                      className="btn btn-secondary"
                      style={{ padding: '8px', fontSize: '0.8rem', borderRadius: '8px', display: 'flex', gap: '4px', justifyContent: 'center' }}
                    >
                      <Camera size={14} color="var(--neon-cyan)" />
                      <span>{settingsCameraActive ? 'Close Camera' : 'Camera Capture'}</span>
                    </button>

                    <label
                      className="btn btn-secondary"
                      style={{ padding: '8px', fontSize: '0.8rem', borderRadius: '8px', display: 'flex', gap: '4px', justifyContent: 'center', cursor: 'pointer', margin: 0 }}
                    >
                      <Upload size={14} color="var(--neon-violet)" />
                      <span>Upload Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleSettingsFileUpload}
                        style={{ display: 'none' }}
                      />
                    </label>
                  </div>

                  <div style={{ marginTop: '4px' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                      Or Paste Image Web URL:
                    </span>
                    <input
                      type="url"
                      placeholder="https://images.unsplash.com/..."
                      className="form-input"
                      value={adminPic.startsWith('data:image') ? '' : adminPic}
                      onChange={(e) => { stopSettingsCamera(); setAdminPic(e.target.value); }}
                      style={{ fontSize: '0.8rem', padding: '8px' }}
                    />
                  </div>

                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1, padding: '10px' }}>
                  Save Profile Changes
                </button>
                <button
                  type="button"
                  onClick={() => { stopSettingsCamera(); setShowSettings(false); }}
                  className="btn btn-secondary"
                  style={{ flex: 1, padding: '10px' }}
                >
                  Close
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
          marginBottom: '30px'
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
          marginBottom: '30px'
        }}>
          <AlertTriangle size={18} />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Telemetry Metric Widgets */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '24px',
        marginBottom: '40px'
      }}>
        <div className="glass-card" style={{ padding: '20px' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Fleet Size</span>
          <h2 style={{ fontSize: '2.2rem', fontWeight: 800, marginTop: '4px' }}>{totalFleetSize}</h2>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Vehicles Registered</span>
        </div>
        <div className="glass-card" style={{ padding: '20px' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Active Trips</span>
          <h2 style={{ fontSize: '2.2rem', fontWeight: 800, marginTop: '4px', color: 'var(--neon-cyan)' }}>{activeRentals}</h2>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Cars Currently Rented</span>
        </div>
        <div className="glass-card" style={{ padding: '20px' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>In Maintenance</span>
          <h2 style={{ fontSize: '2.2rem', fontWeight: 800, marginTop: '4px', color: 'var(--amber)' }}>{inMaintenance}</h2>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Undergoing Repairs</span>
        </div>
        <div className="glass-card" style={{ padding: '20px' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Gross Revenue</span>
          <h2 style={{ fontSize: '2.2rem', fontWeight: 800, marginTop: '4px', color: 'var(--emerald)' }}>₹{grossRevenue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h2>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>All Paid Rentals</span>
        </div>
      </div>

      {/* Two-Column Operation Panel */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
        gap: '40px',
        marginBottom: '40px'
      }}>
        {/* Left Side: Dynamic Fleet Inventory Management */}
        <div className="glass-card" style={{ padding: '30px' }}>
          <h3 style={{ fontSize: '1.3rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Car size={20} color="var(--neon-cyan)" />
            <span>Fleet Inventory List</span>
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxHeight: '450px', overflowY: 'auto', paddingRight: '6px' }}>
            {cars.map((car) => (
              <div key={car.id} style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 16px',
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid var(--border-glass)',
                borderRadius: '12px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <img
                    src={car.imageUrl || 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=500'}
                    alt={car.make}
                    style={{ width: '60px', height: '40px', objectFit: 'cover', borderRadius: '6px' }}
                  />
                  <div>
                    <h5 style={{ fontSize: '0.95rem', fontWeight: 600 }}>{car.make} {car.model}</h5>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        Plate: {car.plateNumber} | ₹{car.pricePerDay.toLocaleString('en-IN', { maximumFractionDigits: 0 })}/day
                      </span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--neon-cyan)', fontWeight: 600 }}>
                        📍 Hub: {car.location}
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <select
                    className="form-input"
                    value={car.status}
                    onChange={(e) => handleUpdateStatus(car.id, e.target.value)}
                    style={{ padding: '6px 10px', fontSize: '0.8rem', width: '130px', background: 'var(--bg-surface)' }}
                    disabled={car.status === 'RENTED'}
                  >
                    <option value="AVAILABLE">Available</option>
                    <option value="MAINTENANCE">Maintenance</option>
                    <option value="RENTED" disabled>Rented</option>
                  </select>

                  <button
                    onClick={() => handleDeleteCar(car.id)}
                    className="btn btn-danger"
                    style={{ padding: '8px', borderRadius: '8px' }}
                    disabled={car.status === 'RENTED'}
                    title="Remove Car"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Register New Vehicle Panel */}
        <div className="glass-card" style={{ padding: '30px' }}>
          <h3 style={{ fontSize: '1.3rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Plus size={20} color="var(--neon-violet)" />
            <span>Register New Vehicle</span>
          </h3>

          <form onSubmit={handleAddCar} style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '16px'
          }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Brand Make *</label>
              <input
                type="text"
                placeholder="e.g. Tesla"
                className="form-input"
                value={make}
                onChange={(e) => setMake(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Model Name *</label>
              <input
                type="text"
                placeholder="e.g. Model Y"
                className="form-input"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Manufacture Year *</label>
              <input
                type="number"
                placeholder="e.g. 2023"
                className="form-input"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Plate Number *</label>
              <input
                type="text"
                placeholder="e.g. EV-TESLA7"
                className="form-input"
                value={plateNumber}
                onChange={(e) => setPlateNumber(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ margin: 0, gridColumn: 'span 2' }}>
              <label className="form-label">Daily Price (₹) *</label>
              <select
                className="form-input"
                value={priceOption}
                onChange={(e) => {
                  const val = e.target.value;
                  setPriceOption(val);
                  if (val !== 'custom') {
                    setPricePerDay(val);
                  } else {
                    setPricePerDay(''); // Let user type custom
                  }
                }}
                style={{ background: 'var(--bg-surface)' }}
                required
              >
                <option value="1000">₹1,000 / day (Budget Hatchback)</option>
                <option value="2000">₹2,000 / day (Standard Sedan)</option>
                <option value="3500">₹3,500 / day (Premium Sedan)</option>
                <option value="5000">₹5,000 / day (Compact SUV / Tesla)</option>
                <option value="7500">₹7,500 / day (Premium SUV)</option>
                <option value="10000">₹10,000 / day (Premium EV)</option>
                <option value="15000">₹15,000 / day (Luxury SUV / BMW X5)</option>
                <option value="25000">₹25,000 / day (Luxury Supercar / Audi R8)</option>
                <option value="custom">Custom Price...</option>
              </select>
            </div>

            {priceOption === 'custom' && (
              <div className="form-group animate-fade-in" style={{ margin: 0, gridColumn: 'span 2' }}>
                <label className="form-label">Custom Daily Price (₹) *</label>
                <input
                  type="number"
                  placeholder="Enter custom daily rate (min ₹300)"
                  className="form-input"
                  value={pricePerDay}
                  onChange={(e) => setPricePerDay(e.target.value)}
                  min="300"
                  required
                />
              </div>
            )}

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Vehicle Category</label>
              <select
                className="form-input"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                style={{ background: 'var(--bg-surface)' }}
              >
                <option value="SEDAN">Sedan</option>
                <option value="SUV">SUV</option>
                <option value="LUXURY">Luxury</option>
                <option value="ELECTRIC">Electric</option>
              </select>
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Location Hub Hub *</label>
              <select
                className="form-input"
                value={carLocation}
                onChange={(e) => setCarLocation(e.target.value)}
                style={{ background: 'var(--bg-surface)' }}
                required
              >
                <option value="Palakol">Palakol Town</option>
                <option value="Narsapuram">Narsapuram (Nearby)</option>
                <option value="Bhimavaram">Bhimavaram (Nearby)</option>
                <option value="Penugonda">Penugonda (Nearby)</option>
              </select>
            </div>

            <div className="glass-card" style={{ gridColumn: 'span 2', margin: 0, padding: '16px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-glass)' }}>
              <label className="form-label" style={{ marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Vehicle Image Portrait *</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--neon-cyan)' }}>Real-Time Camera & Upload Enabled</span>
              </label>

              {/* Preview Box */}
              {imageUrl && (
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }} className="animate-fade-in">
                  <div style={{ position: 'relative' }}>
                    <img
                      src={imageUrl}
                      alt="Car Preview"
                      style={{ width: '180px', height: '110px', objectFit: 'cover', borderRadius: '8px', border: '2px solid var(--neon-cyan)' }}
                    />
                    <button
                      type="button"
                      onClick={() => setImageUrl('')}
                      style={{
                        position: 'absolute',
                        top: '-8px',
                        right: '-8px',
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        background: 'var(--rose)',
                        color: '#fff',
                        border: 'none',
                        fontSize: '12px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 800
                      }}
                      title="Remove Image"
                    >
                      ×
                    </button>
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                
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
                        maxWidth: '320px',
                        height: 'auto',
                        aspectRatio: '1.5',
                        borderRadius: '8px',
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
                        📸 Take Vehicle Snapshot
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

                {/* Camera / Upload buttons */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={cameraActive ? stopCamera : startCamera}
                    className="btn btn-secondary"
                    style={{ padding: '10px', fontSize: '0.85rem', borderRadius: '8px', display: 'flex', gap: '6px', justifyContent: 'center' }}
                  >
                    <Camera size={16} color="var(--neon-cyan)" />
                    <span>{cameraActive ? 'Close Camera' : '📷 Capture Live'}</span>
                  </button>

                  <label
                    className="btn btn-secondary"
                    style={{ padding: '10px', fontSize: '0.85rem', borderRadius: '8px', display: 'flex', gap: '6px', justifyContent: 'center', cursor: 'pointer', margin: 0 }}
                  >
                    <Upload size={16} color="var(--neon-violet)" />
                    <span>Upload Image File</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      style={{ display: 'none' }}
                    />
                  </label>
                </div>

                {/* URL paste field */}
                <div style={{ marginTop: '4px' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>
                    Or Paste Image Web URL:
                  </span>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/..."
                    className="form-input"
                    value={imageUrl.startsWith('data:image') ? '' : imageUrl}
                    onChange={(e) => { stopCamera(); setImageUrl(e.target.value); }}
                    style={{ fontSize: '0.85rem', padding: '10px' }}
                  />
                </div>

              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ gridColumn: 'span 2', padding: '12px', marginTop: '10px' }}
            >
              Add Car to Catalog
            </button>
          </form>
        </div>
      </div>

      {/* Global Bookings Log Manager */}
      <div className="glass-card" style={{ padding: '30px' }}>
        <h3 style={{ fontSize: '1.4rem', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Calendar size={22} color="var(--neon-cyan)" />
          <span>Universal Bookings Operations Log</span>
        </h3>

        {bookings.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
            No bookings made in the system yet.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '950px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-glass)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                  <th style={{ padding: '16px' }}>Booking ID</th>
                  <th style={{ padding: '16px' }}>Renter Info</th>
                  <th style={{ padding: '16px' }}>Vehicle</th>
                  <th style={{ padding: '16px' }}>Trip Duration</th>
                  <th style={{ padding: '16px' }}>Total Price</th>
                  <th style={{ padding: '16px' }}>Status</th>
                  <th style={{ padding: '16px', textAlign: 'right' }}>Staff Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking.id} style={{ borderBottom: '1px solid var(--border-glass)', fontSize: '0.9rem' }} className="animate-fade-in">
                    <td style={{ padding: '16px', fontWeight: 600, color: 'var(--text-muted)' }}>
                      #{booking.id}
                    </td>

                    {/* Renter Details */}
                    <td style={{ padding: '16px' }}>
                      <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{booking.user.name}</p>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{booking.user.email}</span>
                    </td>

                    {/* Car details */}
                    <td style={{ padding: '16px' }}>
                      <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{booking.car.make} {booking.car.model}</p>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Plate: {booking.car.plateNumber}</span>
                    </td>

                    {/* Trip dates */}
                    <td style={{ padding: '16px' }}>
                      <span style={{ display: 'block', fontSize: '0.85rem' }}>{booking.startDate}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>to {booking.endDate}</span>
                    </td>

                    {/* Total Price */}
                    <td style={{ padding: '16px', fontWeight: 700, color: 'var(--neon-cyan)' }}>
                      ₹{booking.totalPrice.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>

                    {/* Booking Status badge */}
                    <td style={{ padding: '16px' }}>
                      <span className={`badge badge-${booking.status.toLowerCase()}`}>
                        {booking.status}
                      </span>
                    </td>

                    {/* Operations controls */}
                    <td style={{ padding: '16px', textAlign: 'right' }}>
                      {booking.status === 'CONFIRMED' && (
                        <button
                          onClick={() => handleActivateBooking(booking.id)}
                          className="btn btn-primary"
                          style={{ padding: '6px 12px', fontSize: '0.75rem', borderRadius: '6px' }}
                        >
                          Hand Over Keys
                        </button>
                      )}

                      {booking.status === 'ACTIVE' && (
                        <button
                          onClick={() => handleCompleteBooking(booking.id)}
                          className="btn"
                          style={{
                            background: 'rgba(16, 185, 129, 0.15)',
                            border: '1px solid rgba(16, 185, 129, 0.3)',
                            color: 'var(--emerald)',
                            padding: '6px 12px',
                            fontSize: '0.75rem',
                            borderRadius: '6px'
                          }}
                        >
                          Process Return
                        </button>
                      )}

                      {booking.status === 'PENDING' && (
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          Awaiting Payment
                        </span>
                      )}

                      {booking.status === 'COMPLETED' && (
                        <span style={{ fontSize: '0.8rem', color: 'var(--emerald)' }}>
                          Trip Completed
                        </span>
                      )}

                      {booking.status === 'CANCELLED' && (
                        <span style={{ fontSize: '0.8rem', color: 'var(--rose)' }}>
                          Trip Cancelled
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
