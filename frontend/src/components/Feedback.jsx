import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Feedback({ user }) {
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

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

  const fetchFeedbacks = async (eventId) => {
    try {
      const res = await axios.get(`http://localhost:5000/api/feedback/${eventId}`, {
        headers: { 'x-auth-token': token }
      });
      setFeedbacks(res.data);
    } catch (err) {
      console.log('Error', err);
      setFeedbacks([]);
    }
  };

  const handleEventSelect = (event) => {
    setSelectedEvent(event);
    fetchFeedbacks(event._id);
    setRating(5);
    setComment('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await axios.post('http://localhost:5000/api/feedback', 
        { eventId: selectedEvent._id, rating, comment },
        { headers: { 'x-auth-token': token } }
      );
      alert('Feedback submitted');
      fetchFeedbacks(selectedEvent._id);
      setRating(5);
      setComment('');
    } catch (err) {
      alert(err.response?.data?.msg || 'Failed');
    } finally {
      setSubmitting(false);
    }
  };

  const renderStars = (rate) => {
    let stars = '';
    for (let i = 1; i <= 5; i++) {
      stars += i <= rate ? '★' : '☆';
    }
    return stars;
  };

  const getAverageRating = () => {
    if (feedbacks.length === 0) return 0;
    const sum = feedbacks.reduce((acc, fb) => acc + fb.rating, 0);
    return (sum / feedbacks.length).toFixed(1);
  };

  if (loading) {
    return <div className="text-center">Loading...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h2>Event Feedback</h2>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        
        {/* Left - Events List */}
        <div>
          <h3 style={{ marginBottom: '16px', color: '#fff' }}>Select Event</h3>
          {events.length === 0 ? (
            <div className="card text-center">
              <p>No events available.</p>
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

        {/* Right - Feedback Form */}
        <div>
          {selectedEvent ? (
            <div>
              <div className="card" style={{ marginBottom: '20px' }}>
                <h3 style={{ marginBottom: '8px', color: '#fff' }}>{selectedEvent.name}</h3>
                <p style={{ color: '#888', marginBottom: '20px' }}>Share your experience</p>
                
                <form onSubmit={handleSubmit}>
                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', marginBottom: '8px', color: '#fff' }}>Rating</label>
                    <div style={{ display: 'flex', gap: '12px', fontSize: '28px', cursor: 'pointer' }}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <span
                          key={star}
                          onClick={() => setRating(star)}
                          style={{ 
                            color: star <= rating ? '#4a6fa5' : '#444',
                            cursor: 'pointer'
                          }}
                        >
                          ★
                        </span>
                      ))}
                    </div>
                  </div>

                  <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', marginBottom: '8px', color: '#fff' }}>Comment</label>
                    <textarea
                      className="input-field"
                      rows="4"
                      placeholder="Tell us what you liked..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      required
                    />
                  </div>

                  <button type="submit" className="btn-primary" disabled={submitting}>
                    {submitting ? 'Submitting...' : 'Submit Feedback'}
                  </button>
                </form>
              </div>

              <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h4 style={{ color: '#fff' }}>Ratings</h4>
                  <span style={{ color: '#4a6fa5' }}>Average: {getAverageRating()} / 5</span>
                </div>
                
                {feedbacks.length === 0 ? (
                  <p style={{ color: '#888' }}>No feedback yet.</p>
                ) : (
                  <div>
                    {feedbacks.map((fb, idx) => (
                      <div key={idx} style={{ padding: '12px 0', borderBottom: '1px solid #1a1a1a' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                          <strong style={{ color: '#fff' }}>{fb.userName}</strong>
                          <span style={{ color: '#4a6fa5' }}>{renderStars(fb.rating)}</span>
                        </div>
                        <p style={{ fontSize: '14px', color: '#888' }}>{fb.comment}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="card text-center">
              <p>Select an event to leave feedback.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Feedback;