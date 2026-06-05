import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import Events from './components/Events';
import CreateEvent from './components/CreateEvent';
import EventDetail from './components/EventDetail';
import JoinRequest from './components/JoinRequest';
import ManageRequests from './components/ManageRequests';
import Members from './components/Members';
import Tasks from './components/Tasks';
import CreateTask from './components/CreateTask';
import Leaderboard from './components/Leaderboard';
import Announcements from './components/Announcements';
import Feedback from './components/Feedback';

function App() {
  const [user, setUser] = useState(null);
  const [currentPage, setCurrentPage] = useState('dashboard');

  useEffect(() => {
    const savedUser = localStorage.getItem('clubsync_user');
    if (savedUser) {
      const parsed = JSON.parse(savedUser);
      setUser(parsed);
    }
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('clubsync_user', JSON.stringify(userData));
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('clubsync_user');
    setCurrentPage('dashboard');
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  let pageContent;
  switch (currentPage) {
    case 'dashboard':
      pageContent = <Dashboard user={user} />;
      break;
    case 'events':
      pageContent = <Events user={user} />;
      break;
    case 'create-event':
      pageContent = <CreateEvent user={user} />;
      break;
    case 'event-detail':
      pageContent = <EventDetail user={user} />;
      break;
    case 'join-request':
      pageContent = <JoinRequest user={user} />;
      break;
    case 'manage-requests':
      pageContent = <ManageRequests user={user} />;
      break;
    case 'members':
      pageContent = <Members user={user} />;
      break;
    case 'tasks':
      pageContent = <Tasks user={user} />;
      break;
    case 'create-task':
      pageContent = <CreateTask user={user} />;
      break;
    case 'leaderboard':
      pageContent = <Leaderboard user={user} />;
      break;
    case 'announcements':
      pageContent = <Announcements user={user} />;
      break;
    case 'feedback':
      pageContent = <Feedback user={user} />;
      break;
    default:
      pageContent = <Dashboard user={user} />;
  }

  return (
    <div>
      <Navbar 
        user={user} 
        onLogout={handleLogout} 
        onNavigate={setCurrentPage}
        currentPage={currentPage}
      />
      <div className="container">
        {pageContent}
      </div>
    </div>
  );
}

export default App;