import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Announcements({ user }) {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);

  // Get token from localStorage
  const getUserData = () => {
    const saved = localStorage.getItem('clubsync_user');
    return saved ? JSON.parse(saved) : null;
  };

  const userData = getUserData();
  const token = userData?.token;

  // Fetch announcements
  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/announcements', {
        headers: { 'x-auth-token': token }
      });
      setAnnouncements(res.data);
    } catch (err) {
      console.log('Error fetching announcements', err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await axios.post('http://localhost:5000/api/announcements', formData, {
        headers: { 'x-auth-token': token }
      });
      alert('Announcement posted successfully');
      setFormData({ title: '', message: '' });
      setShowForm(false);
      fetchAnnouncements();
    } catch (err) {
      alert(err.response?.data?.msg || 'Failed to post announcement');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="text-center">Loading announcements...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h2>Announcements</h2>
        {(user.role === 'president' || user.role === 'admin') && (
          <button 
            className="btn btn-primary" 
            onClick={() => setShowForm(!showForm)}
            style={{ width: 'auto' }}
          >
            {showForm ? 'Cancel' : '+ Post Announcement'}
          </button>
        )}
      </div>

      {/* Post Announcement Form - only for president/admin */}
      {showForm && (
        <div className="card" style={{ marginBottom: '24px', padding: '24px' }}>
          <h3 style={{ marginBottom: '16px' }}>Create New Announcement</h3>
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              name="title"
              className="input-field"
              placeholder="Announcement Title"
              value={formData.title}
              onChange={handleChange}
              required
              style={{ marginBottom: '12px' }}
            />
            <textarea
              name="message"
              className="input-field"
              rows="4"
              placeholder="Write your announcement here..."
              value={formData.message}
              onChange={handleChange}
              required
              style={{ marginBottom: '16px' }}
            />
            <button 
              type="submit" 
              className="btn btn-primary" 
              disabled={submitting}
            >
              {submitting ? 'Posting...' : 'Post Announcement'}
            </button>
          </form>
        </div>
      )}

      {/* Announcements List */}
      {announcements.length === 0 ? (
        <div className="card text-center">
          <p>No announcements yet.</p>
          {(user.role === 'president' || user.role === 'admin') && (
            <button 
              className="btn btn-primary" 
              onClick={() => setShowForm(true)}
              style={{ marginTop: '16px', width: 'auto' }}
            >
              Post First Announcement
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {announcements.map((announcement) => (
            <div key={announcement._id} className="card" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', flexWrap: 'wrap', marginBottom: '12px' }}>
                <h3 style={{ color: '#1e3c72' }}>{announcement.title}</h3>
                <span className="badge" style={{ background: '#e0e0e0', color: '#666', fontSize: '12px' }}>
                  {new Date(announcement.createdAt).toLocaleDateString()}
                </span>
              </div>
              <p style={{ color: '#555', lineHeight: '1.6' }}>{announcement.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Announcements;