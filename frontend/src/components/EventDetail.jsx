import React, { useState, useEffect } from 'react';
import axios from 'axios';

function EventDetail({ user }) {
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [attendees, setAttendees] = useState([]);
  const [studentEmail, setStudentEmail] = useState('');
  const [loading, setLoading] = useState(true);

  const getUserData = () => {
    const saved = localStorage.getItem('clubsync_user');
    return saved ? JSON.parse(saved) : null;
  };

  const userData = getUserData();
  const token = userData?.token;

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
      console.log('Error', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAttendees = async (eventId) => {
    try {
      const res = await axios.get(`http://localhost:5000/api/attendees/${eventId}`, {
        headers: { 'x-auth-token': token }
      });
      setAttendees(res.data);
    } catch (err) {
      console.log('Error', err);
      setAttendees([]);
    }
  };

  const handleEventSelect = (event) => {
    setSelectedEvent(event);
    fetchAttendees(event._id);
    setStudentEmail('');
  };

  const handleCheckin = async () => {
    if (!studentEmail) {
      alert('Enter student email');
      return;
    }

    if (!selectedEvent) {
      alert('Select an event first');
      return;
    }

    try {
      const res = await axios.post('http://localhost:5000/api/checkin', 
        { eventId: selectedEvent._id },
        { headers: { 'x-auth-token': token } }
      );
      alert(res.data.msg);
      fetchAttendees(selectedEvent._id);
      setStudentEmail('');
      
      // Refresh user points in localStorage
      const meRes = await axios.get('http://localhost:5000/api/me', {
        headers: { 'x-auth-token': token }
      });
      const savedUser = localStorage.getItem('clubsync_user');
      if (savedUser) {
        const userData = JSON.parse(savedUser);
        userData.points = meRes.data.points;
        localStorage.setItem('clubsync_user', JSON.stringify(userData));
      }
    } catch (err) {
      alert(err.response?.data?.msg || 'Check-in failed');
    }
  };

  if (loading) {
    return <div className="text-center">Loading...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h2>Check In</h2>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        
        <div>
          <h3 style={{ marginBottom: '16px', color: '#fff' }}>Events</h3>
          {events.length === 0 ? (
            <div className="card text-center">
              <p>No events.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {events.map((event) => (
                <div 
                  key={event._id}
                  className="card"
                  onClick={() => handleEventSelect(event)}
                  style={{ 
                    cursor: 'pointer',
                    border: selectedEvent?._id === event._id ? '1px solid #4a6fa5' : '1px solid #1a1a1a',
                    background: selectedEvent?._id === event._id ? '#0a0a0a' : '#050505',
                    padding: '16px'
                  }}
                >
                  <h4 style={{ marginBottom: '4px', color: '#fff' }}>{event.name}</h4>
                  <p style={{ fontSize: '13px', color: '#888' }}>{event.date} | {event.venue}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          {selectedEvent ? (
            <div>
              <div className="card" style={{ marginBottom: '20px' }}>
                <h3 style={{ marginBottom: '8px', color: '#fff' }}>{selectedEvent.name}</h3>
                <p style={{ color: '#888', marginBottom: '20px' }}>{selectedEvent.date} at {selectedEvent.venue}</p>
                
                {selectedEvent.qrCode && (
                  <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                    <img src={selectedEvent.qrCode} alt="QR" style={{ maxWidth: '120px' }} />
                  </div>
                )}

                <input
                  type="email"
                  className="input-field"
                  placeholder="Student email"
                  value={studentEmail}
                  onChange={(e) => setStudentEmail(e.target.value)}
                />
                
                <button className="btn-primary" onClick={handleCheckin} style={{ width: '100%' }}>
                  Mark Check In
                </button>
              </div>

              <div className="card">
                <h4>Checked In ({attendees.length})</h4>
                {attendees.length === 0 ? (
                  <p style={{ color: '#888', marginTop: '12px' }}>None yet.</p>
                ) : (
                  <ul style={{ marginTop: '12px', listStyle: 'none' }}>
                    {attendees.map((person, idx) => (
                      <li key={idx} style={{ padding: '8px 0', borderBottom: '1px solid #1a1a1a' }}>
                        {person.name}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ) : (
            <div className="card text-center">
              <p>Select an event to start check in.</p>
            </div>
          )}
        </div>
      </div>

      <div className="card" style={{ marginTop: '24px', padding: '20px' }}>
        <h4 style={{ marginBottom: '12px', color: '#fff' }}>How to Check In</h4>
        <ol style={{ marginLeft: '20px', lineHeight: '1.8', color: '#888' }}>
          <li>President creates event - QR code generated</li>
          <li>Student shows QR code or gives email</li>
          <li>Enter student email and click Check In</li>
          <li>System marks attendance and adds 10 points</li>
        </ol>
      </div>
    </div>
  );
}

export default EventDetail;