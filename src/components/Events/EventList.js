import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useLocation } from 'react-router-dom';
import { fetchEvents } from '../../store/slices/eventSlice';
import { 
  FaCalendarAlt, 
  FaMapMarkerAlt, 
  FaClock, 
  FaUsers, 
  FaEye, 
  FaEdit, 
  FaTrash,
  FaPlus,
  FaSearch,
  FaFilter
} from 'react-icons/fa';
import './Events.css';

const EventList = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const { events, isLoading } = useSelector((state) => state.events);
  const { user } = useSelector((state) => state.auth);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    dispatch(fetchEvents());
  }, [dispatch, location.pathname]);

  const canManageEvents = user && (user.role === 'admin' || user.role === 'employee');

  // Ensure events is always an array and add safety checks for properties
  const eventsArray = Array.isArray(events) ? events : [];
  
  const filteredEvents = eventsArray.filter(event => {
    // Safety checks for undefined properties
    const title = event?.title || '';
    const location = event?.location || '';
    const eventDate = event?.date;
    
    const matchesSearch = title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         location.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterStatus === 'all') return matchesSearch;
    if (filterStatus === 'upcoming') return matchesSearch && eventDate && new Date(eventDate) >= new Date();
    if (filterStatus === 'past') return matchesSearch && eventDate && new Date(eventDate) < new Date();
    
    return matchesSearch;
  });

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleDelete = (eventId) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      // TODO: Implement delete functionality
      console.log('Deleting event:', eventId);
    }
  };

  if (isLoading) {
    return (
      <div className="events-loading">
        <div className="loading-spinner"></div>
        <p>Loading events...</p>
      </div>
    );
  }

  return (
    <div className="events-list">
      <div className="events-container">
        <div className="events-header">
          <div className="header-content">
            <h1>Events</h1>
            <p>Manage and view all events</p>
          </div>
          
          {canManageEvents && (
            <Link to="/events/new" className="create-event-btn">
              <FaPlus /> Create Event
            </Link>
          )}
        </div>

        <div className="events-controls">
          <div className="search-bar">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search events..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="filter-controls">
            <FaFilter className="filter-icon" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="all">All Events</option>
              <option value="upcoming">Upcoming</option>
              <option value="past">Past Events</option>
            </select>
          </div>
        </div>

        {filteredEvents.length === 0 ? (
          <div className="empty-state">
            <FaCalendarAlt className="empty-icon" />
            <h3>No events found</h3>
            <p>
              {searchTerm || filterStatus !== 'all' 
                ? 'Try adjusting your search or filter criteria'
                : 'No events have been created yet'
              }
            </p>
            {canManageEvents && !searchTerm && filterStatus === 'all' && (
              <Link to="/events/new" className="create-first-event">
                <FaPlus /> Create your first event
              </Link>
            )}
          </div>
        ) : (
          <div className="events-grid">
            {filteredEvents.map(event => (
              <div key={event._id || event.id} className={`event-card ${event.date && new Date(event.date) < new Date() ? 'past' : 'upcoming'}`}>
                <div className="event-date-badge">
                  <span className="day">
                    {event.date ? new Date(event.date).getDate() : '?'}
                  </span>
                  <span className="month">
                    {event.date ? new Date(event.date).toLocaleDateString('en-US', { month: 'short' }) : '???'}
                  </span>
                </div>

                <div className="event-content">
                  <h3 className="event-title">{event.title || 'Untitled Event'}</h3>
                  <p className="event-description">{event.description || 'No description available'}</p>
                  
                  <div className="event-meta">
                    <div className="meta-item">
                      <FaClock />
                      <span>{event.date ? formatDate(event.date) : 'Date TBD'}</span>
                    </div>
                    <div className="meta-item">
                      <FaMapMarkerAlt />
                      <span>{event.location || 'Location TBD'}</span>
                    </div>
                    <div className="meta-item">
                      <FaUsers />
                      <span>{event.maxAttendees || 'Unlimited'} attendees</span>
                    </div>
                  </div>
                </div>

                <div className="event-actions">
                  <Link to={`/events/${event._id || event.id}`} className="action-btn view-btn">
                    <FaEye />
                  </Link>
                  
                  {canManageEvents && (
                    <>
                      <Link to={`/events/edit/${event._id || event.id}`} className="action-btn edit-btn">
                        <FaEdit />
                      </Link>
                      <button
                        onClick={() => handleDelete(event._id || event.id)}
                        className="action-btn delete-btn"
                      >
                        <FaTrash />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default EventList;