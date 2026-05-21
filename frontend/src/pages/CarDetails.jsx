import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../context/AuthContext';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Calendar, Tag, ShieldCheck, HelpCircle, Info } from 'lucide-react';

const CarDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token, user } = useAuth();

  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [error, setError] = useState('');
  
  // Dynamic Pricing Preview States
  const [durationDays, setDurationDays] = useState(0);
  const [priceDetails, setPriceDetails] = useState({ base: 0, discount: 0, total: 0 });

  useEffect(() => {
    const fetchCarDetails = async () => {
      try {
        const response = await api.get(`/cars/${id}`);
        setCar(response.data);
      } catch (err) {
        console.error('Failed to load car details:', err);
        setError('Vehicle not found.');
      } finally {
        setLoading(false);
      }
    };
    fetchCarDetails();
  }, [id]);

  // Calculate pricing preview on the fly as dates change
  useEffect(() => {
    if (!startDate || !endDate || !car) {
      setDurationDays(0);
      return;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    
    if (end < start) {
      setDurationDays(0);
      return;
    }

    // Calculate days (partial days count as 1)
    const timeDiff = end.getTime() - start.getTime();
    const days = Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1;
    
    setDurationDays(days);

    const base = days * car.pricePerDay;
    let discount = 0;
    
    if (days >= 7) {
      discount = base * 0.10; // 10% off
    } else if (days >= 3) {
      discount = base * 0.05; // 5% off
    }

    const total = base - discount;
    setPriceDetails({ base, discount, total });

  }, [startDate, endDate, car]);

  const handleBooking = async (e) => {
    e.preventDefault();
    setError('');

    if (!token) {
      navigate('/login');
      return;
    }

    if (!startDate || !endDate) {
      setError('Please select both reservation dates.');
      return;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (start < today) {
      setError('Reservation start date cannot be in the past.');
      return;
    }

    if (end < start) {
      setError('Return date must be after or equal to pickup date.');
      return;
    }

    try {
      // 1. Create the booking reservation (PENDING state)
      const response = await api.post('/bookings', {
        carId: car.id,
        startDate,
        endDate
      });

      // 2. Redirect to customer dashboard for payment approval
      navigate('/dashboard', { state: { newBookingId: response.data.id } });
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed. This car might already be reserved.');
    }
  };

  const getMinDate = () => {
    const today = new Date();
    const dd = String(today.getDate()).padStart(2, '0');
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const yyyy = today.getFullYear();
    return `${yyyy}-${mm}-${dd}`;
  };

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

  if (error && !car) {
    return (
      <div style={{ padding: '60px 5%', maxWidth: '600px', margin: '0 auto' }}>
        <div className="glass-card" style={{ textAlign: 'center', padding: '40px' }}>
          <h3 style={{ color: 'var(--rose)', marginBottom: '16px' }}>{error}</h3>
          <Link to="/" className="btn btn-secondary">
            <ArrowLeft size={16} /> Back to Fleet
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '40px 5%', maxWidth: '1200px', margin: '0 auto' }} className="animate-fade-in">
      <Link to="/" style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        color: 'var(--text-secondary)',
        textDecoration: 'none',
        marginBottom: '30px',
        fontSize: '0.95rem'
      }} className="nav-link">
        <ArrowLeft size={16} /> Back to Fleet Inventory
      </Link>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))',
        gap: '40px',
        alignItems: 'start'
      }}>
        {/* Left Side: Vehicle Details Display */}
        <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
          <img
            src={car.imageUrl || 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=500'}
            alt={`${car.make} ${car.model}`}
            style={{ width: '100%', height: '350px', objectFit: 'cover' }}
          />
          <div style={{ padding: '30px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div>
                <span className={`badge badge-${car.status.toLowerCase()}`} style={{ marginBottom: '8px' }}>
                  {car.status}
                </span>
                <h1 style={{ fontSize: '2.2rem', fontWeight: 800 }}>{car.make} {car.model}</h1>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--neon-cyan)' }}>
                  ₹{car.pricePerDay.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                </span>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>/day</span>
              </div>
            </div>

            <hr style={{ border: 0, borderTop: '1px solid var(--border-glass)', margin: '20px 0' }} />

            <h3 style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>Vehicle Specifications</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '0.95rem' }}>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Class category:</span>
                <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{car.category}</p>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Registration Plate:</span>
                <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{car.plateNumber}</p>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Manufacture Year:</span>
                <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{car.year}</p>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Insurance Coverage:</span>
                <p style={{ fontWeight: 600, color: 'var(--emerald)' }}>Fully Insured</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Interactive Reservation Booking Form */}
        <div className="glass-card" style={{ padding: '35px' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>Configure Reservation</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '24px' }}>
            Choose your rental duration. Discount of 5% applies for 3+ days, and 10% for 7+ days!
          </p>

          {error && (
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
              <Info size={16} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleBooking}>
            <div className="form-group">
              <label className="form-label">
                <Calendar size={14} style={{ marginRight: '6px' }} /> Pickup Date
              </label>
              <input
                type="date"
                className="form-input"
                value={startDate}
                min={getMinDate()}
                onChange={(e) => setStartDate(e.target.value)}
                onClick={(e) => {
                  try {
                    e.target.showPicker();
                  } catch (err) {
                    console.warn(err);
                  }
                }}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: '24px' }}>
              <label className="form-label">
                <Calendar size={14} style={{ marginRight: '6px' }} /> Return Date
              </label>
              <input
                type="date"
                className="form-input"
                value={endDate}
                min={startDate || getMinDate()}
                onChange={(e) => setEndDate(e.target.value)}
                onClick={(e) => {
                  try {
                    e.target.showPicker();
                  } catch (err) {
                    console.warn(err);
                  }
                }}
                required
              />
            </div>

            {/* Dynamic Pricing Engine Preview Breakdown */}
            {durationDays > 0 && (
              <div style={{
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid var(--border-glass)',
                borderRadius: '12px',
                padding: '20px',
                marginBottom: '28px'
              }}>
                <h4 style={{ fontSize: '0.95rem', color: 'var(--text-primary)', marginBottom: '14px', fontFamily: 'var(--font-display)' }}>
                  Pricing Invoice Preview
                </h4>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '8px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Daily rental rate:</span>
                  <span>₹{car.pricePerDay.toLocaleString('en-IN', { maximumFractionDigits: 0 })} x {durationDays} days</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '8px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Base subtotal price:</span>
                  <span>₹{priceDetails.base.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>

                {priceDetails.discount > 0 && (
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.9rem',
                    marginBottom: '8px',
                    color: 'var(--emerald)'
                  }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Tag size={12} /> Duration Discount:
                    </span>
                    <span>-₹{priceDetails.discount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                )}

                <hr style={{ border: 0, borderTop: '1px solid var(--border-glass)', margin: '12px 0' }} />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.95rem', fontWeight: 600 }}>Net Total Price:</span>
                  <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--neon-cyan)' }}>
                    ₹{priceDetails.total.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            )}

            {/* Booking action trigger button */}
            {car.status === 'AVAILABLE' ? (
              <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '14px' }}>
                {token ? 'Reserve & Proceed' : 'Login to Book Vehicle'}
              </button>
            ) : (
              <button type="button" className="btn btn-secondary" disabled style={{ width: '100%', padding: '14px' }}>
                Vehicle Unavailable
              </button>
            )}
          </form>

          {/* Security and assurance metrics */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginTop: '20px',
            color: 'var(--text-muted)',
            fontSize: '0.8rem',
            justifyContent: 'center'
          }}>
            <ShieldCheck size={14} color="var(--emerald)" />
            <span>100% Secure Simulated Transaction | Cancel anytime up to pickup</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CarDetails;
