import React from 'react';

function Navbar({ user, onLogout, onNavigate, currentPage }) {
  
  const memberMenus = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'events', label: 'Events' },
    { id: 'join-request', label: 'Join Society' },
    { id: 'tasks', label: 'My Tasks' },
    { id: 'leaderboard', label: 'Leaderboard' },
    { id: 'announcements', label: 'Announcements' },
    { id: 'feedback', label: 'Feedback' }
  ];

  const presidentMenus = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'events', label: 'Events' },
    { id: 'announcements', label: 'Announcements' },
    { id: 'create-event', label: 'Create Event' },
    { id: 'create-task', label: 'Assign Task' },
    { id: 'event-detail', label: 'Check In' },
    { id: 'manage-requests', label: 'Join Requests' }
  ];

  const adminMenus = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'events', label: 'Events' },
    { id: 'announcements', label: 'Announcements' },
    { id: 'create-event', label: 'Create Event' },
    { id: 'create-task', label: 'Assign Task' },
    { id: 'event-detail', label: 'Check In' },
    { id: 'manage-requests', label: 'Join Requests' },
    { id: 'members', label: 'Members' }
  ];

  let menus = [];
  
  if (user.role === 'member') {
    menus = memberMenus;
  } else if (user.role === 'president') {
    menus = presidentMenus;
  } else if (user.role === 'admin') {
    menus = adminMenus;
  }

  return (
    <nav className="navbar">
      <h2 onClick={() => onNavigate('dashboard')} style={{ cursor: 'pointer' }}>
        ClubSync
      </h2>

      <div className="nav-menu">
        {menus.map(item => (
          <button
            key={item.id}
            className={`nav-btn ${currentPage === item.id ? 'active' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="user-section">
        <span className="user-points">{user.points || 0} pts</span>
        <span className="user-name">{user.name.split(' ')[0]}</span>
        <button className="logout-btn" onClick={onLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;