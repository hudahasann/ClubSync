import React, { useState, useEffect } from 'react';
import axios from 'axios';

function ManageRequests({ user }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const getUserData = () => {
    const saved = localStorage.getItem('clubsync_user');
    return saved ? JSON.parse(saved) : null;
  };

  const userData = getUserData();
  const token = userData?.token;

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/join-requests', {
        headers: { 'x-auth-token': token }
      });
      setRequests(res.data);
    } catch (err) {
      console.log('Error', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDecision = async (id, status) => {
    try {
      await axios.put(`http://localhost:5000/api/join-request/${id}`, 
        { status },
        { headers: { 'x-auth-token': token } }
      );
      alert(`Request ${status}`);
      fetchRequests();
    } catch (err) {
      alert(err.response?.data?.msg || 'Failed');
    }
  };

  const pendingCount = requests.filter(r => r.status === 'pending').length;

  if (loading) {
    return <div className="text-center">Loading...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h2>Join Requests</h2>
        <span className="user-points">Pending: {pendingCount}</span>
      </div>

      {requests.length === 0 ? (
        <div className="card text-center">
          <p>No join requests yet.</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((req) => (
                <tr key={req._id}>
                  <td>{req.name}</td>
                  <td>{req.email}</td>
                  <td>{req.reason}</td>
                  <td>
                    <span style={{ color: req.status === 'pending' ? '#4a6fa5' : '#888' }}>
                      {req.status}
                    </span>
                  </td>
                  <td>
                    {req.status === 'pending' && (
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button 
                          className="quick-btn" 
                          onClick={() => handleDecision(req._id, 'approved')}
                          style={{ padding: '4px 12px' }}
                        >
                          Approve
                        </button>
                        <button 
                          className="logout-btn" 
                          onClick={() => handleDecision(req._id, 'rejected')}
                          style={{ padding: '4px 12px', background: '#333' }}
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default ManageRequests;