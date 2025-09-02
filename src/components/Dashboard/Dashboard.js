import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchEvents } from '../../store/slices/eventSlice';
import { 
  FaCalendarAlt, 
  FaUsers, 
  FaChartLine, 
  FaPlus,
  FaClock,
  FaMapMarkerAlt,
  FaEye
} from 'react-icons/fa';
import './Dashboard.css';

const Dashboard = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { events, isLoading } = useSelector((state) => state.events);

  useEffect(() => {
    dispatch(fetchEvents());
  }, [dispatch]);

  const canCreateEvents = user && (user.role === 'admin' || user.role === 'employee');
  const canAccessReports = user && (user.role === 'admin' || user.role === 'employee');

  // Ensure events is always an array
  const eventsArray = Array.isArray(events) ? events : [];

  // Get upcoming events (next 5)
  const upcomingEvents = eventsArray
    .filter(event => new Date(event.date) >= new Date())
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 5);

  // Get recent events (last 5)
  const recentEvents = eventsArray
    .filter(event => new Date(event.date) < new Date())
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  const totalEvents = eventsArray.length;
  const upcomingCount = eventsArray.filter(event => new Date(event.date) >= new Date()).length;
  const completedCount = eventsArray.filter(event => new Date(event.date) < new Date()).length;

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="dashboard">
      <div className="dashboard-container">
        <div className="dashboard-header">
          <div className="welcome-section">
            <h1>Welcome back, {user?.firstName}!</h1>
            <p>Here's what's happening with your events</p>
          </div>
          
          {canCreateEvents && (
            <Link to="/events/new" className="create-event-btn">
              <FaPlus /> Create Event
            </Link>
          )}
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">
              <FaCalendarAlt />
            </div>
            <div className="stat-content">
              <h3>{totalEvents}</h3>
              <p>Total Events</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon upcoming">
              <FaClock />
            </div>
            <div className="stat-content">
              <h3>{upcomingCount}</h3>
              <p>Upcoming Events</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon completed">
              <FaUsers />
            </div>
            <div className="stat-content">
              <h3>{completedCount}</h3>
              <p>Completed Events</p>
            </div>
          </div>

          {canAccessReports && (
            <div className="stat-card">
              <div className="stat-icon reports">
                <FaChartLine />
              </div>
              <div className="stat-content">
                <h3>Reports</h3>
                <p>
                  <Link to="/reports">View Analytics</Link>
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="quick-actions">
          <h2>Quick Actions</h2>
          <div className="action-grid">
            <Link to="/events" className="action-card">
              <FaCalendarAlt className="action-icon" />
              <h3>View All Events</h3>
              <p>Browse and manage all events</p>
            </Link>

            {canCreateEvents && (
              <Link to="/events/new" className="action-card">
                <FaPlus className="action-icon" />
                <h3>Create New Event</h3>
                <p>Add a new event to the system</p>
              </Link>
            )}

            {canAccessReports && (
              <Link to="/reports" className="action-card">
                <FaChartLine className="action-icon" />
                <h3>Generate Reports</h3>
                <p>View analytics and generate reports</p>
              </Link>
            )}

            <Link to="/profile" className="action-card">
              <FaUsers className="action-icon" />
              <h3>My Profile</h3>
              <p>Update your profile information</p>
            </Link>
          </div>
        </div>

        {/* Events Overview */}
        <div className="events-overview">
          <div className="events-section">
            <div className="section-header">
              <h2>Upcoming Events</h2>
              <Link to="/events" className="view-all-link">View All</Link>
            </div>
            
            {isLoading ? (
              <div className="loading">Loading events...</div>
            ) : upcomingEvents.length > 0 ? (
              <div className="events-list">
                {upcomingEvents.map(event => (
                  <div key={event._id} className="event-card">
                    <div className="event-date">
                      <span className="day">
                        {new Date(event.date).getDate()}
                      </span>
                      <span className="month">
                        {new Date(event.date).toLocaleDateString('en-US', { month: 'short' })}
                      </span>
                    </div>
                    <div className="event-details">
                      <h3>{event.title}</h3>
                      <p className="event-meta">
                        <FaClock /> {formatDate(event.date)}
                      </p>
                      <p className="event-meta">
                        <FaMapMarkerAlt /> {event.location}
                      </p>
                    </div>
                    <div className="event-actions">
                      <Link to={`/events/${event._id}`} className="view-btn">
                        <FaEye />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <FaCalendarAlt className="empty-icon" />
                <p>No upcoming events</p>
                {canCreateEvents && (
                  <Link to="/events/new" className="create-first-event">
                    Create your first event
                  </Link>
                )}
              </div>
            )}
          </div>

          {recentEvents.length > 0 && (
            <div className="events-section">
              <div className="section-header">
                <h2>Recent Events</h2>
                <Link to="/events" className="view-all-link">View All</Link>
              </div>
              
              <div className="events-list">
                {recentEvents.map(event => (
                  <div key={event._id} className="event-card completed">
                    <div className="event-date">
                      <span className="day">
                        {new Date(event.date).getDate()}
                      </span>
                      <span className="month">
                        {new Date(event.date).toLocaleDateString('en-US', { month: 'short' })}
                      </span>
                    </div>
                    <div className="event-details">
                      <h3>{event.title}</h3>
                      <p className="event-meta">
                        <FaClock /> {formatDate(event.date)}
                      </p>
                      <p className="event-meta">
                        <FaMapMarkerAlt /> {event.location}
                      </p>
                    </div>
                    <div className="event-actions">
                      <Link to={`/events/${event._id}`} className="view-btn">
                        <FaEye />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;