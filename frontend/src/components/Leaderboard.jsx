import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Leaderboard({ user }) {
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);

  const getUserData = () => {
    const saved = localStorage.getItem('clubsync_user');
    return saved ? JSON.parse(saved) : null;
  };

  const userData = getUserData();
  const token = userData?.token;

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/leaderboard', {
        headers: { 'x-auth-token': token }
      });
      setLeaders(res.data);
    } catch (err) {
      console.log('Error fetching leaderboard', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center">Loading...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h2>Leaderboard</h2>
      </div>

      {/* Your Points Card */}
      <div className="points-card" style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
          <div>
            <h3>Your Points</h3>
            <p>Earn points by checking in to events</p>
          </div>
          <div className="points-number">{user.points}</div>
        </div>
      </div>

      {/* Leaderboard Table */}
      {leaders.length === 0 ? (
        <div className="card text-center">
          <p>No members with points yet.</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table style={{ width: '100%' }}>
            <thead>
              <tr>
                <th style={{ width: '80px' }}>Rank</th>
                <th>Name</th>
                <th style={{ width: '100px' }}>Points</th>
              </tr>
            </thead>
            <tbody>
              {leaders.map((member, index) => (
                <tr key={member._id} style={member.email === user.email ? { background: '#1a1a2a' } : {}}>
                  <td style={{ fontWeight: '500' }}>#{index + 1}</td>
                  <td>
                    {member.name}
                    {member.email === user.email && (
                      <span style={{ marginLeft: '12px', fontSize: '12px', color: '#4a6fa5' }}>(You)</span>
                    )}
                  </td>
                  <td style={{ fontWeight: '600', color: '#4a6fa5' }}>{member.points}</td>
                </tr>
              ))}
            </tbody>
           </table>
        </div>
      )}

      {/* Info Box */}
      <div className="card" style={{ marginTop: '32px', padding: '20px' }}>
        <h4 style={{ marginBottom: '12px', color: '#ffffff', fontSize: '14px', fontWeight: '500' }}>How to Earn Points</h4>
        <ul style={{ marginLeft: '20px', lineHeight: '1.8', color: '#888888', fontSize: '13px' }}>
          <li>Check in to events using QR code - 10 points per event</li>
          <li>Complete assigned tasks - points added by president</li>
          <li>Participate in society activities</li>
        </ul>
      </div>
    </div>
  );
}

export default Leaderboard;