import React, { useState } from 'react';
import axios from 'axios';

function JoinRequest({ user }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    reason: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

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
      await axios.post('http://localhost:5000/api/join-request', formData);
      setSubmitted(true);
      setFormData({ name: '', email: '', reason: '' });
    } catch (err) {
      alert(err.response?.data?.msg || 'Failed to submit request');
    } finally {
      setLoading(false);
    }
  };

  // If already a member, show different message
  if (user && user.role !== 'member') {
    return (
      <div className="card text-center">
        <h3>You are already a member</h3>
        <p>You have full access to all society features.</p>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="card text-center">
        <h3>Request Submitted Successfully!</h3>
        <p>Your request has been sent to the society president.</p>
        <p>You will be notified once approved.</p>
        <button 
          className="btn btn-primary" 
          onClick={() => setSubmitted(false)}
          style={{ marginTop: '16px', width: 'auto' }}
        >
          Submit Another Request
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h2>Join Our Society</h2>
      </div>

      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <div className="card" style={{ padding: '24px', marginBottom: '24px' }}>
          <h3>Why Join Us?</h3>
          <ul style={{ marginTop: '16px', marginLeft: '20px', lineHeight: '1.8' }}>
            <li>Participate in exciting events</li>
            <li>Earn points and get certificates</li>
            <li>Learn new skills</li>
            <li>Network with like-minded students</li>
            <li>Get leadership opportunities</li>
          </ul>
        </div>

        <form onSubmit={handleSubmit} className="card" style={{ padding: '24px' }}>
          <h3 style={{ marginBottom: '20px' }}>Application Form</h3>
          
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Full Name</label>
            <input
              type="text"
              name="name"
              className="input-field"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Email Address</label>
            <input
              type="email"
              name="email"
              className="input-field"
              placeholder="your.email@university.com"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Why do you want to join?</label>
            <textarea
              name="reason"
              className="input-field"
              rows="4"
              placeholder="Tell us about your interests and why you want to be part of our society..."
              value={formData.reason}
              onChange={handleChange}
              required
            />
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            disabled={loading}
          >
            {loading ? 'Submitting...' : 'Submit Application'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default JoinRequest;