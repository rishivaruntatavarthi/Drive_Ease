import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Car, LogOut, User, Wallet, Grid, Sun, Moon } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [theme, setTheme] = useState(localStorage.getItem('de_theme') || 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('de_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav style={{
      background: 'var(--bg-glass)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      borderBottom: '1px solid var(--border-glass)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      padding: '16px 5%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      transition: 'var(--transition-smooth)'
    }}>
      {/* Brand logo */}
      <Link to="/" style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        textDecoration: 'none',
        color: 'var(--text-primary)'
      }}>
        <div style={{
          background: 'linear-gradient(135deg, var(--neon-cyan), var(--neon-violet))',
          padding: '8px',
          borderRadius: '10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <Car size={22} color="#070913" />
        </div>
        <span style={{
          fontFamily: 'var(--font-display)',
          fontSize: '1.4rem',
          fontWeight: 800,
          background: 'linear-gradient(90deg, var(--text-primary), var(--text-secondary))',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          Drive<span style={{ color: 'var(--neon-cyan)', WebkitTextFillColor: 'initial' }}>Ease</span>
        </span>
      </Link>

      {/* Navigation Options */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        <Link to="/" style={{
          color: 'var(--text-secondary)',
          textDecoration: 'none',
          fontSize: '0.95rem',
          fontWeight: 500,
          transition: 'var(--transition-smooth)'
        }} className="nav-link">
          Browse Fleet
        </Link>

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          style={{
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid var(--border-glass)',
            borderRadius: '50%',
            width: '38px',
            height: '38px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: 'var(--text-primary)',
            transition: 'var(--transition-smooth)',
            outline: 'none'
          }}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? (
            <Sun size={18} color="var(--neon-cyan)" style={{ filter: 'drop-shadow(0 0 4px var(--neon-cyan-glow))' }} />
          ) : (
            <Moon size={18} color="var(--neon-violet)" style={{ filter: 'drop-shadow(0 0 4px var(--neon-violet-glow))' }} />
          )}
        </button>

        {user ? (
          <>
            {/* Wallet Tracker */}
            {user.role === 'ROLE_CUSTOMER' && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: 'rgba(0, 229, 255, 0.08)',
                border: '1px solid rgba(0, 229, 255, 0.2)',
                padding: '6px 14px',
                borderRadius: '9999px',
                fontSize: '0.9rem',
                fontWeight: 600,
                color: 'var(--neon-cyan)'
              }}>
                <Wallet size={16} />
                <span>₹{user.balance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
            )}

            {/* Dashboard Selector */}
            <Link to={user.role === 'ROLE_ADMIN' ? '/admin-dashboard' : '/dashboard'} style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              color: 'var(--text-primary)',
              textDecoration: 'none',
              fontSize: '0.95rem',
              fontWeight: 500,
            }}>
              <Grid size={16} />
              <span>Dashboard</span>
            </Link>

            {/* User name & avatar wrapper clickable */}
            <Link
              to={user.role === 'ROLE_ADMIN' ? '/admin-dashboard' : '/dashboard'}
              state={user.role === 'ROLE_ADMIN' ? { openProfile: true } : { activeTab: 'profile' }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                color: 'var(--text-secondary)',
                fontSize: '0.95rem',
                textDecoration: 'none',
                cursor: 'pointer',
                transition: 'var(--transition-smooth)'
              }}
              title="Edit Profile"
            >
              {user.profilePicture ? (
                <img
                  src={user.profilePicture}
                  alt={user.name}
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '2px solid var(--neon-cyan)',
                    boxShadow: '0 0 8px var(--neon-cyan-glow)'
                  }}
                />
              ) : (
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--neon-cyan), var(--neon-violet))',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#070913',
                  fontWeight: 700,
                  fontSize: '0.85rem'
                }}>
                  {user.name.charAt(0).toUpperCase()}
                </div>
              )}
              <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{user.name.split(' ')[0]}</span>
            </Link>

            {/* Logout button */}
            <button onClick={handleLogout} className="btn btn-secondary" style={{
              padding: '8px 16px',
              fontSize: '0.85rem',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              <LogOut size={14} />
              <span>Logout</span>
            </button>
          </>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Link to="/login" className="btn btn-secondary" style={{
              padding: '8px 16px',
              fontSize: '0.85rem',
              borderRadius: '8px'
            }}>
              Sign In
            </Link>
            <Link to="/register" className="btn btn-primary" style={{
              padding: '8px 16px',
              fontSize: '0.85rem',
              borderRadius: '8px'
            }}>
              Register
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
