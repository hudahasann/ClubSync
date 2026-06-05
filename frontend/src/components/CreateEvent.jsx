import React, { useState } from 'react';
import axios from 'axios';

function CreateEvent({ user }) {
  const [formData, setFormData] = useState({
    name: '',
    date: '',
    venue: '',
    description: ''
  });
  const [loading, setLoading] = useState(false);
  const [createdEvent, setCreatedEvent] = useState(null);

  // Get token from localStorage
  const getUserData = () => {
    const saved = localStorage.getItem('clubsync_user');
    return saved ? JSON.parse(saved) : null;
  };

  const userData = getUserData();
  const token = userData?.token;

  // Check if user is allowed (president or admin)
  if (user.role === 'member') {
    return (
      <div className="card text-center">
        <h3>Access Denied</h3>
        <p>Only President and Admin can create events.</p>
      </div>
    );
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await axios.post('http://localhost:5000/api/events', formData, {
        headers: { 'x-auth-token': token }
      });
      setCreatedEvent(res.data.event);
      alert('Event created successfully!');
      setFormData({
        name: '',
        date: '',
        venue: '',
        description: ''
      });
    } catch (err) {
      alert(err.response?.data?.msg || 'Failed to create event');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h2>Create New Event</h2>
      </div>

      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <form onSubmit={handleSubmit} className="card" style={{ padding: '24px' }}>
          
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Event Name</label>
            <input
              type="text"
              name="name"
              className="input-field"
              placeholder="e.g., Tech Conference 2024"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Date</label>
            <input
              type="date"
              name="date"
              className="input-field"
              value={formData.date}
              onChange={handleChange}
              required
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Venue</label>
            <input
              type="text"
              name="venue"
              className="input-field"
              placeholder="e.g., Main Auditorium"
              value={formData.venue}
              onChange={handleChange}
              required
            />
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Description</label>
            <textarea
              name="description"
              className="input-field"
              rows="4"
              placeholder="Describe the event..."
              value={formData.description}
              onChange={handleChange}
              required
            />
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            disabled={loading}
          >
            {loading ? 'Creating...' : 'Create Event with QR Code'}
          </button>
        </form>

        {/* Show created event preview */}
        {createdEvent && (
          <div className="card" style={{ marginTop: '24px', padding: '24px' }}>
            <h3>Event Created Successfully!</h3>
            <p><strong>Name:</strong> {createdEvent.name}</p>
            <p><strong>Date:</strong> {createdEvent.date}</p>
            <p><strong>Venue:</strong> {createdEvent.venue}</p>
            <p><strong>Description:</strong> {createdEvent.description}</p>
            {createdEvent.qrCode && (
              <div className="text-center" style={{ marginTop: '16px' }}>
                <p><strong>QR Code for Check-in:</strong></p>
                <img src={createdEvent.qrCode} alt="QR Code" style={{ maxWidth: '150px', marginTop: '8px' }} />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default CreateEvent;