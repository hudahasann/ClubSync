import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Tasks({ user }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Get token from localStorage
  const getUserData = () => {
    const saved = localStorage.getItem('clubsync_user');
    return saved ? JSON.parse(saved) : null;
  };

  const userData = getUserData();
  const token = userData?.token;

  // Fetch my tasks when page loads
  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/tasks', {
        headers: { 'x-auth-token': token }
      });
      setTasks(res.data);
    } catch (err) {
      console.log('Error fetching tasks', err);
      alert('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  // Update task status
  const updateStatus = async (id, newStatus) => {
    try {
      await axios.put(`http://localhost:5000/api/tasks/${id}`, 
        { status: newStatus },
        { headers: { 'x-auth-token': token } }
      );
      alert(`Task marked as ${newStatus}`);
      fetchTasks(); // Refresh the list
    } catch (err) {
      alert(err.response?.data?.msg || 'Failed to update task');
    }
  };

  // Count tasks by status
  const pendingTasks = tasks.filter(t => t.status === 'pending').length;
  const completedTasks = tasks.filter(t => t.status === 'completed').length;

  // Get status badge color
  const getStatusBadge = (status) => {
    switch(status) {
      case 'pending':
        return { background: '#ffc107', color: '#333', text: 'Pending' };
      case 'in-progress':
        return { background: '#17a2b8', color: 'white', text: 'In Progress' };
      case 'completed':
        return { background: '#28a745', color: 'white', text: 'Completed' };
      default:
        return { background: '#6c757d', color: 'white', text: status };
    }
  };

  if (loading) {
    return <div className="text-center">Loading tasks...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h2>My Tasks</h2>
        {user.role !== 'member' && (
          <button 
            className="btn btn-primary" 
            onClick={() => window.location.href = '/create-task'}
            style={{ width: 'auto' }}
          >
            + Assign New Task
          </button>
        )}
      </div>

      {/* Stats Summary */}
      <div className="dashboard-cards" style={{ marginBottom: '24px' }}>
        <div className="card">
          <h3>Total Tasks</h3>
          <div className="number">{tasks.length}</div>
        </div>
        <div className="card">
          <h3>Pending</h3>
          <div className="number" style={{ color: '#ffc107' }}>{pendingTasks}</div>
        </div>
        <div className="card">
          <h3>Completed</h3>
          <div className="number" style={{ color: '#28a745' }}>{completedTasks}</div>
        </div>
      </div>

      {tasks.length === 0 ? (
        <div className="card text-center">
          <p>No tasks assigned to you yet.</p>
          {user.role !== 'member' && (
            <button 
              className="btn btn-primary" 
              onClick={() => window.location.href = '/create-task'}
              style={{ marginTop: '16px', width: 'auto' }}
            >
              Assign First Task
            </button>
          )}
        </div>
      ) : (
        <div className="events-grid">
          {tasks.map((task) => {
            const statusStyle = getStatusBadge(task.status);
            return (
              <div key={task._id} className="event-card">
                <div className="event-info">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
                    <h3 style={{ margin: 0 }}>{task.title}</h3>
                    <span className="badge" style={statusStyle}>
                      {statusStyle.text}
                    </span>
                  </div>
                  
                  <p style={{ color: '#666', marginBottom: '12px' }}>{task.description}</p>
                  
                  <p style={{ fontSize: '14px', marginBottom: '8px' }}>
                    <strong>Deadline:</strong> {task.deadline || 'No deadline'}
                  </p>
                  
                  <p style={{ fontSize: '14px', marginBottom: '16px' }}>
                    <strong>Assigned by:</strong> {task.createdBy || 'President'}
                  </p>

                  {/* Status update buttons for members */}
                  {user.role === 'member' && task.status !== 'completed' && (
                    <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                      {task.status === 'pending' && (
                        <button 
                          className="btn btn-primary" 
                          onClick={() => updateStatus(task._id, 'in-progress')}
                          style={{ flex: 1 }}
                        >
                          Start Task
                        </button>
                      )}
                      {task.status === 'in-progress' && (
                        <button 
                          className="btn btn-success" 
                          onClick={() => updateStatus(task._id, 'completed')}
                          style={{ flex: 1 }}
                        >
                          Mark Complete
                        </button>
                      )}
                    </div>
                  )}

                  {/* President/Admin can also update status */}
                  {user.role !== 'member' && task.status !== 'completed' && (
                    <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                      <button 
                        className="btn btn-success" 
                        onClick={() => updateStatus(task._id, 'completed')}
                        style={{ flex: 1 }}
                      >
                        Mark Complete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Tasks;