import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api, useAuth } from '../context/AuthContext';
import { Search, Sparkles, SlidersHorizontal, BatteryCharging, ShieldAlert, MapPin } from 'lucide-react';

const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Radius of Earth in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
};

const Home = () => {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedLocation, setSelectedLocation] = useState('ALL');
  const [closestHubDetails, setClosestHubDetails] = useState(null);

  const { user } = useAuth();

  useEffect(() => {
    const fetchCars = async () => {
      try {
        const response = await api.get('/cars');
        setCars(response.data);
      } catch (err) {
        console.error('Failed to load fleet:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCars();
  }, []);

  // Compute closest hub dynamically based on user's live position
  useEffect(() => {
    if (user && user.latitude && user.longitude) {
      let minDistance = Infinity;
      let closestHub = null;

      const HUBS = [
        { name: 'Palakol', latitude: 16.5244, longitude: 81.7289 },
        { name: 'Narsapuram', latitude: 16.4422, longitude: 81.6966 },
        { name: 'Bhimavaram', latitude: 16.5449, longitude: 81.5212 },
        { name: 'Penugonda', latitude: 16.6333, longitude: 81.7833 }
      ];

      HUBS.forEach((hub) => {
        const distance = calculateDistance(user.latitude, user.longitude, hub.latitude, hub.longitude);
        if (distance < minDistance) {
          minDistance = distance;
          closestHub = { ...hub, distance };
        }
      });

      if (closestHub) {
        setClosestHubDetails(closestHub);
        setSelectedLocation(closestHub.name);
      }
    }
  }, [user]);

  const categories = ['ALL', 'SEDAN', 'SUV', 'LUXURY', 'ELECTRIC'];

  const filteredCars = cars.filter((car) => {
    const matchesSearch =
      `${car.make} ${car.model}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
      car.plateNumber.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === 'ALL' || car.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const directMatches = selectedLocation === 'ALL'
    ? filteredCars
    : filteredCars.filter((car) => car.location.toLowerCase() === selectedLocation.toLowerCase());

  const nearbySuggestions = selectedLocation === 'ALL'
    ? []
    : filteredCars.filter((car) => car.location.toLowerCase() !== selectedLocation.toLowerCase());

  return (
    <div style={{ padding: '40px 5%', maxWidth: '1400px', margin: '0 auto' }} className="animate-fade-in">
      {/* Hero Banner Section */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(15, 18, 37, 0.9), rgba(7, 9, 19, 0.9))',
        border: '1px solid rgba(255, 255, 255, 0.05)',
        borderRadius: '24px',
        padding: '60px 40px',
        marginBottom: '40px',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: '0 20px 50px rgba(0,0,0,0.4)'
      }}>
        {/* Glow backdrop elements */}
        <div style={{
          position: 'absolute',
          top: '-50%',
          right: '-20%',
          width: '500px',
          height: '500px',
          background: 'radial-gradient(circle, var(--neon-cyan-glow) 0%, transparent 70%)',
          pointerEvents: 'none'
        }} />
        <div style={{
          position: 'absolute',
          bottom: '-50%',
          left: '-20%',
          width: '500px',
          height: '500px',
          background: 'radial-gradient(circle, var(--neon-violet-glow) 0%, transparent 70%)',
          pointerEvents: 'none'
        }} />

        <div style={{ position: 'relative', zIndex: 1, maxWidth: '650px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'rgba(0, 229, 255, 0.1)',
            border: '1px solid rgba(0, 229, 255, 0.2)',
            padding: '6px 14px',
            borderRadius: '9999px',
            fontSize: '0.8rem',
            fontWeight: 600,
            color: 'var(--neon-cyan)',
            marginBottom: '20px'
          }}>
            <Sparkles size={12} />
            <span>DRIVE THE FUTURE TODAY</span>
          </div>
          
          <h1 style={{
            fontSize: '3.2rem',
            fontWeight: 800,
            lineHeight: 1.1,
            marginBottom: '16px',
            background: 'linear-gradient(90deg, #ffffff, #94a3b8)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            Premium Fleets.<br />
            <span style={{
              background: 'linear-gradient(90deg, var(--neon-cyan), var(--neon-violet))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>Seamless Rentals.</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', lineHeight: 1.6, marginBottom: '30px' }}>
            Book premium SUVs, luxurious sedans, and high-performance electric vehicles in seconds. Experience absolute convenience with our secure, zero-hassle digital platform.
          </p>
        </div>
      </div>

      {/* Proximity Matching Detected Banner */}
      {closestHubDetails && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          background: 'rgba(244, 63, 94, 0.06)',
          border: '1px solid rgba(244, 63, 94, 0.2)',
          padding: '14px 24px',
          borderRadius: '16px',
          color: 'var(--text-primary)',
          fontSize: '0.9rem',
          marginBottom: '30px',
          boxShadow: '0 4px 15px rgba(244, 63, 94, 0.05)',
          animation: 'fadeIn 0.5s ease-out'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <MapPin size={18} color="var(--neon-cyan)" />
            <span>
              📍 Proximity selected <strong>{closestHubDetails.name} Hub</strong> (~{closestHubDetails.distance.toFixed(1)} km away based on your coordinates)
            </span>
          </div>
          <button 
            onClick={() => setSelectedLocation('ALL')} 
            className="btn btn-secondary"
            style={{ padding: '6px 12px', fontSize: '0.8rem', borderRadius: '8px' }}
          >
            Clear Hub Filter
          </button>
        </div>
      )}

      {/* Filter and Search Bar Container */}
      <div className="glass-card" style={{ padding: '20px', marginBottom: '40px', display: 'flex', flexWrap: 'wrap', gap: '20px', alignItems: 'center', justifyContent: 'space-between' }}>
        {/* Category button filter lists */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`btn ${selectedCategory === cat ? 'btn-primary' : 'btn-secondary'}`}
              style={{
                padding: '8px 18px',
                fontSize: '0.85rem',
                borderRadius: '8px'
              }}
            >
              {cat === 'ELECTRIC' && <BatteryCharging size={14} style={{ marginRight: '4px' }} />}
              {cat}
            </button>
          ))}
        </div>

        {/* Location Dropdown selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '10px', padding: '4px 12px' }}>
          <MapPin size={16} color="var(--neon-cyan)" />
          <select
            value={selectedLocation}
            onChange={(e) => setSelectedLocation(e.target.value)}
            style={{ 
              background: 'transparent',
              color: 'var(--text-primary)',
              border: 'none',
              cursor: 'pointer',
              outline: 'none',
              fontSize: '0.85rem',
              padding: '6px 4px',
              fontFamily: 'inherit'
            }}
          >
            <option value="ALL" style={{ background: '#0f1225' }}>All Locations (West Godavari)</option>
            <option value="Palakol" style={{ background: '#0f1225' }}>Palakol Town</option>
            <option value="Narsapuram" style={{ background: '#0f1225' }}>Narsapuram (Nearby)</option>
            <option value="Bhimavaram" style={{ background: '#0f1225' }}>Bhimavaram (Nearby)</option>
            <option value="Penugonda" style={{ background: '#0f1225' }}>Penugonda (Nearby)</option>
          </select>
        </div>

        {/* Search input field */}
        <div style={{ position: 'relative', width: '320px', maxWidth: '100%' }}>
          <Search size={18} color="var(--text-secondary)" style={{
            position: 'absolute',
            left: '14px',
            top: '50%',
            transform: 'translateY(-50%)',
            pointerEvents: 'none'
          }} />
          <input
            type="text"
            placeholder="Search by make, model, category..."
            className="form-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingLeft: '44px' }}
          />
        </div>
      </div>

      {/* Fleet Display Grid */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '100px 0' }}>
          <div className="animate-spin" style={{
            width: '40px',
            height: '40px',
            border: '4px solid var(--neon-cyan)',
            borderTopColor: 'transparent',
            borderRadius: '50%'
          }} />
        </div>
      ) : filteredCars.length === 0 ? (
        <div className="glass-card" style={{
          textAlign: 'center',
          padding: '60px 40px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '16px'
        }}>
          <ShieldAlert size={48} color="var(--text-muted)" />
          <h3 style={{ fontSize: '1.4rem' }}>No Vehicles Found</h3>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '400px', margin: '0 auto' }}>
            We couldn't find any vehicles matching your search criteria. Try modifying your filters or keywords.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '50px' }}>
          
          {/* Main Grid for selectedLocation === 'ALL' */}
          {selectedLocation === 'ALL' ? (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
                <MapPin size={20} color="var(--neon-cyan)" />
                <h2 style={{ fontSize: '1.6rem', fontWeight: 700 }}>Entire West Godavari Fleet ({filteredCars.length})</h2>
              </div>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                gap: '30px'
              }}>
                {filteredCars.map((car) => (
                  <CarCard key={car.id} car={car} />
                ))}
              </div>
            </div>
          ) : (
            <>
              {/* Direct Matches Section */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                  <MapPin size={22} color="var(--neon-cyan)" />
                  <h2 style={{ fontSize: '1.7rem', fontWeight: 700 }}>
                    Available Rentals in <span style={{ color: 'var(--neon-cyan)' }}>{selectedLocation}</span> ({directMatches.length})
                  </h2>
                </div>

                {directMatches.length === 0 ? (
                  <div className="glass-card" style={{
                    padding: '30px',
                    background: 'rgba(255, 255, 255, 0.01)',
                    borderStyle: 'dashed',
                    textAlign: 'center',
                    marginBottom: '20px'
                  }}>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: 1.6 }}>
                      No vehicles are currently parked directly in <strong>{selectedLocation}</strong>. 
                      However, we have fantastic options ready for pickup in neighboring towns just a short drive away!
                    </p>
                  </div>
                ) : (
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                    gap: '30px'
                  }}>
                    {directMatches.map((car) => (
                      <CarCard key={car.id} car={car} />
                    ))}
                  </div>
                )}
              </div>

              {/* Nearby Suggestions Section */}
              {nearbySuggestions.length > 0 && (
                <div>
                  <div style={{
                    borderTop: '1px dashed var(--border-glass)',
                    paddingTop: '40px',
                    marginBottom: '24px'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                      <Sparkles size={20} color="var(--neon-violet)" />
                      <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>
                        Nearby Suggestions in Neighboring Areas
                      </h2>
                    </div>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                      Available for immediate booking in adjacent West Godavari hubs
                    </p>
                  </div>

                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                    gap: '30px'
                  }}>
                    {nearbySuggestions.map((car) => (
                      <CarCard key={car.id} car={car} />
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

        </div>
      )}
    </div>
  );
};

/* Helper Component for Rendering Individual Car Card */
const CarCard = ({ car }) => {
  return (
    <div className="glass-card lift-card animate-fade-in" style={{
      padding: 0,
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      height: '100%'
    }}>
      {/* Car photo wrapper */}
      <div style={{ height: '200px', overflow: 'hidden', position: 'relative' }}>
        <img
          src={car.imageUrl || 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=500'}
          alt={`${car.make} ${car.model}`}
          style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'var(--transition-smooth)' }}
          onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
          onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
        />
        
        {/* Category badge */}
        <div style={{
          position: 'absolute',
          top: '12px',
          left: '12px',
          background: 'rgba(7, 9, 19, 0.8)',
          backdropFilter: 'blur(4px)',
          padding: '4px 10px',
          borderRadius: '6px',
          fontSize: '0.75rem',
          fontWeight: 700,
          color: 'var(--text-primary)',
          letterSpacing: '0.05em'
        }}>
          {car.category}
        </div>
      </div>

      {/* Car Details Content */}
      <div style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
          <div>
            <h3 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', marginBottom: '4px' }}>
              {car.make} {car.model}
            </h3>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Year: {car.year} | Plate: {car.plateNumber}
            </span>
            
            {/* Location Hub Indicator */}
            <div style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '4px', 
              marginTop: '8px', 
              fontSize: '0.8rem', 
              color: 'var(--neon-cyan)', 
              fontWeight: 600,
              background: 'rgba(0, 229, 255, 0.08)',
              border: '1px solid rgba(0, 229, 255, 0.15)',
              padding: '2px 8px',
              borderRadius: '4px'
            }}>
              <MapPin size={12} />
              <span>{car.location} Hub</span>
            </div>
          </div>
          
          {/* Status indicator badge */}
          <span className={`badge badge-${car.status.toLowerCase()}`}>
            {car.status}
          </span>
        </div>

        {/* Pricing summary */}
        <div style={{
          display: 'flex',
          alignItems: 'baseline',
          gap: '4px',
          margin: '18px 0',
          padding: '12px 16px',
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(255, 255, 255, 0.05)',
          borderRadius: '10px'
        }}>
          <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--neon-cyan)' }}>
            ₹{car.pricePerDay.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </span>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>/ day</span>
        </div>

        {/* Primary Card action */}
        <div style={{ marginTop: 'auto' }}>
          {car.status === 'AVAILABLE' ? (
            <Link to={`/car/${car.id}`} className="btn btn-primary" style={{ width: '100%' }}>
              Book Vehicle
            </Link>
          ) : car.status === 'RENTED' ? (
            <button className="btn btn-secondary" disabled style={{ width: '100%' }}>
              Currently Rented
            </button>
          ) : (
            <button className="btn btn-secondary" disabled style={{ width: '100%' }}>
              In Maintenance
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;
