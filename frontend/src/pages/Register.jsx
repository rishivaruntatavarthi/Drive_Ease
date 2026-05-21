import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserPlus, Mail, Key, User, ShieldAlert, CreditCard, Compass, MapPin } from 'lucide-react';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('ROLE_CUSTOMER');
  const [licenseNumber, setLicenseNumber] = useState('');
  
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState('');
  const [locationStatus, setLocationStatus] = useState(''); // '', 'fetching', 'denied'

  const { register, user, error: authError } = useAuth();
  const navigate = useNavigate();

  // If already logged in, redirect immediately
  useEffect(() => {
    if (user) {
      if (user.role === 'ROLE_ADMIN') {
        navigate('/admin-dashboard');
      } else {
        navigate('/');
      }
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');

    if (!name || !email || !password || !role) {
      setLocalError('Please fill in all required fields');
      return;
    }

    if (role === 'ROLE_CUSTOMER' && !licenseNumber) {
      setLocalError("Driver's license number is required for customers");
      return;
    }

    setLocationStatus('fetching');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setLocationStatus('');
        setSubmitting(true);
        const result = await register(name, email, password, role, licenseNumber, latitude, longitude);
        setSubmitting(false);

        if (result.success) {
          navigate('/');
        }
      },
      (error) => {
        console.error('Geolocation error during registration:', error);
        setLocationStatus('denied');
        setSubmitting(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <div style={{
      minHeight: '85vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }} className="animate-fade-in">
      <div className="glass-card" style={{ width: '500px', maxWidth: '100%', padding: '40px', position: 'relative', overflow: 'hidden' }}>
        {/* Geolocation Fetching Overlay */}
        {locationStatus === 'fetching' && (
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'var(--bg-glass)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            borderRadius: '16px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '30px',
            textAlign: 'center',
            zIndex: 10,
          }} className="animate-fade-in">
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'linear-gradient(135deg, var(--neon-cyan), var(--neon-violet))',
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              marginBottom: '20px',
              boxShadow: '0 0 20px var(--neon-cyan-glow)'
            }} className="animate-spin">
              <Compass size={32} color="#1c1917" />
            </div>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '12px', color: 'var(--text-primary)' }}>📍 Connecting Geolocation</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.6' }}>
              Acquiring your browser coordinates to register you at our nearest regional West Godavari hub...
            </p>
          </div>
        )}

        {/* Geolocation Denied / Blocked Overlay */}
        {locationStatus === 'denied' && (
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'var(--bg-deep-space)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            borderRadius: '16px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '30px',
            textAlign: 'center',
            zIndex: 10,
          }} className="animate-fade-in">
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(239, 68, 68, 0.1)',
              border: '2px solid var(--rose)',
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              marginBottom: '16px',
              color: 'var(--rose)'
            }}>
              <MapPin size={28} />
            </div>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '10px', color: 'var(--rose)' }}>Location Access Required</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: '1.5', marginBottom: '20px' }}>
              DriveEase matches you with local active vehicle hubs in <strong>West Godavari</strong> (Palakol, Narsapuram, Bhimavaram, Penugonda). Location permissions are mandatory to register.
            </p>
            <div style={{
              background: 'var(--bg-surface-light)',
              borderRadius: '10px',
              padding: '12px',
              fontSize: '0.8rem',
              color: 'var(--text-secondary)',
              textAlign: 'left',
              width: '100%',
              marginBottom: '20px',
              border: '1px solid var(--border-glass)'
            }}>
              <strong style={{ color: 'var(--text-primary)' }}>How to enable access:</strong>
              <ol style={{ marginLeft: '16px', marginTop: '6px', lineHeight: '1.4' }}>
                <li>Click the lock/settings icon next to the URL in your browser's address bar.</li>
                <li>Set <strong>Location</strong> permission to <strong>Allow</strong>.</li>
                <li>Refresh this page and try registering again.</li>
              </ol>
            </div>
            <button
              onClick={() => window.location.reload()}
              className="btn btn-secondary"
              style={{ width: '100%' }}
            >
              Reload Page
            </button>
          </div>
        )}
        {/* Branding header */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, var(--neon-cyan), var(--neon-violet))',
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            marginBottom: '16px'
          }}>
            <UserPlus size={24} color="#070913" />
          </div>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '8px' }}>Create Account</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Register to rent premium cars and track your bookings
          </p>
        </div>

        {/* Error notification banner */}
        {(localError || authError) && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.25)',
            padding: '12px 16px',
            borderRadius: '10px',
            color: 'var(--rose)',
            fontSize: '0.85rem',
            marginBottom: '20px'
          }}>
            <ShieldAlert size={16} style={{ flexShrink: 0 }} />
            <span>{localError || authError}</span>
          </div>
        )}

        {/* Registration form */}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <div style={{ position: 'relative' }}>
              <User size={16} color="var(--text-muted)" style={{
                position: 'absolute',
                left: '14px',
                top: '50%',
                transform: 'translateY(-50%)'
              }} />
              <input
                type="text"
                placeholder="John Doe"
                className="form-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{ paddingLeft: '40px' }}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} color="var(--text-muted)" style={{
                position: 'absolute',
                left: '14px',
                top: '50%',
                transform: 'translateY(-50%)'
              }} />
              <input
                type="email"
                placeholder="john@example.com"
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ paddingLeft: '40px' }}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password (Min 6 Characters)</label>
            <div style={{ position: 'relative' }}>
              <Key size={16} color="var(--text-muted)" style={{
                position: 'absolute',
                left: '14px',
                top: '50%',
                transform: 'translateY(-50%)'
              }} />
              <input
                type="password"
                placeholder="••••••••"
                className="form-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ paddingLeft: '40px' }}
                minLength={6}
                required
              />
            </div>
          </div>

          {/* Account Role Selector */}
          <div className="form-group">
            <label className="form-label">Account Role</label>
            <select
              className="form-input"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              style={{ background: 'var(--bg-surface)' }}
            >
              <option value="ROLE_CUSTOMER">Customer (Rent Vehicles)</option>
              <option value="ROLE_ADMIN">Administrator (Fleet Manager)</option>
            </select>
          </div>

          {/* License Number Input (Only for Customers) */}
          {role === 'ROLE_CUSTOMER' && (
            <div className="form-group" style={{ marginBottom: '26px' }}>
              <label className="form-label">Driver's License Number</label>
              <div style={{ position: 'relative' }}>
                <CreditCard size={16} color="var(--text-muted)" style={{
                  position: 'absolute',
                  left: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)'
                }} />
                <input
                  type="text"
                  placeholder="e.g. DL-12345-XYZ"
                  className="form-input"
                  value={licenseNumber}
                  onChange={(e) => setLicenseNumber(e.target.value)}
                  style={{ paddingLeft: '40px' }}
                  required
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
            style={{ width: '100%', padding: '14px', marginBottom: '20px' }}
          >
            {submitting ? 'Registering...' : 'Register'}
          </button>
        </form>

        <div style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--neon-cyan)', textDecoration: 'none', fontWeight: 600 }}>
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
