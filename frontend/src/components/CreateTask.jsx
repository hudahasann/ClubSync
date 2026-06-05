import React, { useState, useEffect } from 'react';
import axios from 'axios';

function CreateTask({ user }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    assignedToEmail: '',
    deadline: ''
  });
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const getUserData = () => {
    const saved = localStorage.getItem('clubsync_user');
    return saved ? JSON.parse(saved) : null;
  };

  const userData = getUserData();
  const token = userData?.token;

  if (user.role === 'member') {
    return (
      <div className="card text-center">
        <h3>Access Denied</h3>
        <p>Only Admin and President can assign tasks.</p>
      </div>
    );
  }

  useEffect(() => {
    fetchMembers();
  }, []);

  const fetchMembers = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/members', {
        headers: { 'x-auth-token': token }
      });
      const assignableMembers = res.data.filter(m => m.role === 'member');
      setMembers(assignableMembers);
    } catch (err) {
      console.log('Error', err);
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
    setLoading(true);

    try {
      await axios.post('http://localhost:5000/api/tasks', formData, {
        headers: { 'x-auth-token': token }
      });
      setSubmitted(true);
      setFormData({
        title: '',
        description: '',
        assignedToEmail: '',
        deadline: ''
      });
      setTimeout(() => setSubmitted(false), 3000);
    } catch (err) {
      alert(err.response?.data?.msg || 'Failed to assign task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h2>Assign Task</h2>
      </div>

      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        {submitted && (
          <div className="card" style={{ marginBottom: '20px', background: '#0a0a0a', border: '1px solid #4a6fa5' }}>
            <p style={{ color: '#4a6fa5', textAlign: 'center' }}>Task assigned successfully!</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="card" style={{ padding: '24px' }}>
          
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '8px', color: '#fff' }}>Title</label>
            <input
              type="text"
              name="title"
              className="input-field"
              placeholder="e.g., Prepare event flyer"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '8px', color: '#fff' }}>Description</label>
            <textarea
              name="description"
              className="input-field"
              rows="4"
              placeholder="Describe what needs to be done..."
              value={formData.description}
              onChange={handleChange}
              required
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '8px', color: '#fff' }}>Assign To</label>
            <select
              name="assignedToEmail"
              className="input-field"
              value={formData.assignedToEmail}
              onChange={handleChange}
              required
              style={{ background: '#1a1a1a', color: '#fff', border: '1px solid #333' }}
            >
              <option value="">Select a member</option>
              {members.map((member) => (
                <option key={member._id} value={member.email}>
                  {member.name}
                </option>
              ))}
            </select>
            {members.length === 0 && (
              <p style={{ fontSize: '12px', color: '#ff4444', marginTop: '4px' }}>
                No members available. Add members first.
              </p>
            )}
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', marginBottom: '8px', color: '#fff' }}>Deadline</label>
            <input
              type="date"
              name="deadline"
              className="input-field"
              value={formData.deadline}
              onChange={handleChange}
              required
            />
          </div>

          <button 
            type="submit" 
            className="btn-primary" 
            disabled={loading || members.length === 0}
            style={{ width: '100%' }}
          >
            {loading ? 'Assigning...' : 'Assign Task'}
          </button>
        </form>

        <div className="card" style={{ marginTop: '24px', padding: '20px' }}>
          <h4 style={{ marginBottom: '12px', color: '#fff' }}>Tips</h4>
          <ul style={{ marginLeft: '20px', lineHeight: '1.8', color: '#888' }}>
            <li>Tasks help members stay organized</li>
            <li>Members earn points by completing tasks</li>
            <li>You can track task progress from Tasks page</li>
            <li>Only members can be assigned tasks</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default CreateTask;