import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Members({ user }) {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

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
        <h3>Members List</h3>
        <p>Only President and Admin can view all members.</p>
      </div>
    );
  }

  // Fetch all members
  useEffect(() => {
    fetchMembers();
  }, []);

  const fetchMembers = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/members', {
        headers: { 'x-auth-token': token }
      });
      setMembers(res.data);
    } catch (err) {
      console.log('Error fetching members', err);
      alert('Failed to load members');
    } finally {
      setLoading(false);
    }
  };

  // Remove a member
  const handleRemove = async (id, name) => {
    if (window.confirm(`Are you sure you want to remove ${name}?`)) {
      try {
        await axios.delete(`http://localhost:5000/api/members/${id}`, {
          headers: { 'x-auth-token': token }
        });
        alert(`${name} has been removed`);
        fetchMembers(); // Refresh the list
      } catch (err) {
        alert(err.response?.data?.msg || 'Failed to remove member');
      }
    }
  };

  // Count members by role
  const adminCount = members.filter(m => m.role === 'admin').length;
  const presidentCount = members.filter(m => m.role === 'president').length;
  const memberCount = members.filter(m => m.role === 'member').length;

  if (loading) {
    return <div className="text-center">Loading members...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h2>Society Members</h2>
        <div style={{ display: 'flex', gap: '12px' }}>
          <div className="badge" style={{ background: '#1e3c72', color: 'white' }}>
            Total: {members.length}
          </div>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="dashboard-cards" style={{ marginBottom: '24px' }}>
        <div className="card">
          <h3>Admins</h3>
          <div className="number">{adminCount}</div>
        </div>
        <div className="card">
          <h3>Presidents</h3>
          <div className="number">{presidentCount}</div>
        </div>
        <div className="card">
          <h3>Members</h3>
          <div className="number">{memberCount}</div>
        </div>
      </div>

      {members.length === 0 ? (
        <div className="card text-center">
          <p>No members found.</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="member-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Points</th>
                <th>Joined Date</th>
                {user.role !== 'member' && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {members.map((member) => (
                <tr key={member._id}>
                  <td>{member.name}</td>
                  <td>{member.email}</td>
                  <td>
                    <span className={`badge ${
                      member.role === 'admin' ? 'badge-danger' :
                      member.role === 'president' ? 'badge-warning' : 'badge-success'
                    }`}>
                      {member.role}
                    </span>
                  </td>
                  <td>{member.points || 0}</td>
                  <td>{member.createdAt ? new Date(member.createdAt).toLocaleDateString() : 'N/A'}</td>
                  {user.role !== 'member' && member.role !== 'admin' && (
                    <td>
                      <button 
                        className="btn btn-danger" 
                        onClick={() => handleRemove(member._id, member.name)}
                        style={{ padding: '6px 12px', fontSize: '12px' }}
                      >
                        Remove
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Members;