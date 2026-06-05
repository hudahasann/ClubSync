import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Dashboard({ user }) {
  const [stats, setStats] = useState({
    totalMembers: 0,
    totalEvents: 0,
    totalTasks: 0,
    avgRating: 0
  });
  
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem('clubsync_user') 
    ? JSON.parse(localStorage.getItem('clubsync_user')).token 
    : null;

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/stats', {
        headers: { 'x-auth-token': token }
      });
      setStats(res.data);
    } catch (err) {
      console.log('Error fetching stats', err);
    } finally {
      setLoading(false);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  if (loading) {
    return <div className="text-center">Loading dashboard...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>{getGreeting()}, {user.name}!</h2>
        </div>
      </div>

      <div className="dashboard-cards">
        <div className="card">
          <h3>Total Members</h3>
          <div className="number">{stats.totalMembers}</div>
          <p style={{ fontSize: '14px', color: '#888', marginTop: '8px' }}>
            Active society members
          </p>
        </div>

        <div className="card">
          <h3>Total Events</h3>
          <div className="number">{stats.totalEvents}</div>
          <p style={{ fontSize: '14px', color: '#888', marginTop: '8px' }}>
            Events organized so far
          </p>
        </div>

        <div className="card">
          <h3>Tasks Assigned</h3>
          <div className="number">{stats.totalTasks}</div>
          <p style={{ fontSize: '14px', color: '#888', marginTop: '8px' }}>
            Tasks given to members
          </p>
        </div>

        <div className="card">
          <h3>Average Rating</h3>
          <div className="number">{stats.avgRating.toFixed(1)} / 5</div>
          <p style={{ fontSize: '14px', color: '#888', marginTop: '8px' }}>
            From event feedbacks
          </p>
        </div>
      </div>

      <div style={{ marginTop: '32px' }}>
        <h3 style={{ marginBottom: '16px', color: '#e0e0e0' }}>Quick Actions</h3>
        <div className="quick-actions">
          <button className="quick-btn" onClick={() => window.location.href = '/events'}>
            View Events
          </button>
          
          {user.role !== 'member' && (
            <button className="quick-btn" onClick={() => window.location.href = '/manage-requests'}>
              Review Join Requests
            </button>
          )}
          
          <button className="quick-btn" onClick={() => window.location.href = '/leaderboard'}>
            View Leaderboard
          </button>
        </div>
      </div>

      <div className="points-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
          <div>
            <h3>Your Points Balance</h3>
            <p>Earn 10 points for each event check-in</p>
          </div>
          <div className="points-number">{user.points}</div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;