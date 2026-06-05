import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Events({ user }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showQR, setShowQR] = useState(false);

  // Get token from localStorage
  const getUserData = () => {
    const saved = localStorage.getItem('clubsync_user');
    return saved ? JSON.parse(saved) : null;
  };

  const userData = getUserData();
  const token = userData?.token;

  // Fetch all events when page loads
  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/events', {
        headers: { 'x-auth-token': token }
      });
      setEvents(res.data);
    } catch (err) {
      console.log('Error fetching events', err);
      alert('Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  // Register for an event
  const handleRegister = async (eventId) => {
    try {
      await axios.post('http://localhost:5000/api/register-event', 
        { eventId },
        { headers: { 'x-auth-token': token } }
      );
      alert('Successfully registered for event!');
      fetchEvents();
    } catch (err) {
      alert(err.response?.data?.msg || 'Registration failed');
    }
  };

  if (loading) {
    return <div className="text-center">Loading events...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h2>Upcoming Events</h2>
        {user.role !== 'member' && (
          <button 
            className="btn btn-primary" 
            onClick={() => window.location.href = '/create-event'}
            style={{ width: 'auto' }}
          >
            + Create New Event
          </button>
        )}
      </div>

      {events.length === 0 ? (
        <div className="card text-center">
          <p>No events scheduled yet.</p>
          {user.role !== 'member' && (
            <button 
              className="btn btn-primary" 
              onClick={() => window.location.href = '/create-event'}
              style={{ marginTop: '16px', width: 'auto' }}
            >
              Create First Event
            </button>
          )}
        </div>
      ) : (
        <div className="events-grid">
          {events.map((event) => (
            <div key={event._id} className="event-card">
              
              {event.qrCode && (
                <div className="qr-image">
                  <img src={event.qrCode} alt="Event QR Code" />
                  <p style={{ fontSize: '12px', marginTop: '8px' }}>Scan for check-in</p>
                </div>
              )}
              
              <div className="event-info">
                <h3>{event.name}</h3>
                <p>Date: {event.date}</p>
                <p>Venue: {event.venue}</p>
                <p>{event.description}</p>
                
                <div style={{ display: 'flex', gap: '10px', marginTop: '16px', flexWrap: 'wrap' }}>
                  {user.role === 'member' && (
                    <button 
                      className="btn btn-primary" 
                      onClick={() => handleRegister(event._id)}
                      style={{ flex: 1 }}
                    >
                      Register for Event
                    </button>
                  )}
                  
                  <button 
                    className="btn btn-outline" 
                    onClick={() => {
                      setSelectedEvent(event);
                      setShowQR(true);
                    }}
                    style={{ flex: 1 }}
                  >
                    Show QR Code
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* QR Code Modal */}
      {showQR && selectedEvent && (
        <div className="modal" onClick={() => setShowQR(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>{selectedEvent.name}</h3>
            <p>Scan this QR code at event venue to check in</p>
            <div className="text-center">
              {selectedEvent.qrCode && (
                <img src={selectedEvent.qrCode} alt="QR Code" style={{ maxWidth: '200px', margin: '20px auto' }} />
              )}
              <p style={{ fontSize: '12px', color: '#666', marginTop: '16px' }}>
                Event ID: {selectedEvent._id}
              </p>
            </div>
            <button 
              className="btn btn-primary w-100" 
              onClick={() => setShowQR(false)}
              style={{ marginTop: '20px' }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Events;