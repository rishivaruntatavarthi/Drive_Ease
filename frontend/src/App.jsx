import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import CarDetails from './pages/CarDetails';
import CustomerDashboard from './pages/CustomerDashboard';
import AdminDashboard from './pages/AdminDashboard';

// Components
import Navbar from './components/Navbar';

// Protected Route Guard
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        minHeight: '80vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-deep-space)',
        color: 'var(--text-primary)'
      }}>
        <div className="animate-spin" style={{
          width: '32px',
          height: '32px',
          border: '3px solid var(--neon-cyan)',
          borderTopColor: 'transparent',
          borderRadius: '50%'
        }} />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Role violation guard: Admins redirect to admin portal, customers to home
    return <Navigate to={user.role === 'ROLE_ADMIN' ? '/admin-dashboard' : '/'} replace />;
  }

  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          background: 'var(--bg-deep-space)',
          color: 'var(--text-primary)'
        }}>
          {/* Main Global Navigation */}
          <Navbar />
          
          {/* Active Router Views */}
          <div style={{ flex: 1 }}>
            <Routes>
              {/* Public Fleets browsing */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Protected Booking configurator */}
              <Route
                path="/car/:id"
                element={
                  <ProtectedRoute>
                    <CarDetails />
                  </ProtectedRoute>
                }
              />

              {/* Protected Customer Portal */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['ROLE_CUSTOMER']}>
                    <CustomerDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Protected Administrator Fleet Operations */}
              <Route
                path="/admin-dashboard"
                element={
                  <ProtectedRoute allowedRoles={['ROLE_ADMIN']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Catch-all redirection */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
