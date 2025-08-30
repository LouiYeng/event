import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { fetchEventById, deleteEvent } from '../../store/slices/eventSlice';
import {
  FaMapMarkerAlt,
  FaClock,
  FaUsers,
  FaEdit,
  FaTrash,
  FaArrowLeft,
  FaTag
} from 'react-icons/fa';
import './Events.css';

const EventDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentEvent, isLoading } = useSelector((state) => state.events);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (id) {
      dispatch(fetchEventById(id));
    }
  }, [dispatch, id]);

  const canManageEvents = user && (user.role === 'admin' || user.role === 'employee');

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this event? This action cannot be undone.')) {
      dispatch(deleteEvent(id)).then((result) => {
        if (result.type === 'events/deleteEvent/fulfilled') {
          navigate('/events');
        }
      });
    }
  };

  if (isLoading) {
    return (
      <div className="event-details-loading">
        <div className="loading-spinner"></div>
        <p>Loading event details...</p>
      </div>
    );
  }

  if (!currentEvent) {
    return (
      <div className="event-not-found">
        <h2>Event Not Found</h2>
        <p>The event you're looking for doesn't exist or has been removed.</p>
        <Link to="/events" className="back-to-events">
          <FaArrowLeft /> Back to Events
        </Link>
      </div>
    );
  }

  const isUpcoming = new Date(currentEvent.date) >= new Date();

  return (
    <div className="event-details">
      <div className="event-details-container">
        <div className="event-header">
          <Link to="/events" className="back-link">
            <FaArrowLeft /> Back to Events
          </Link>
          
          {canManageEvents && (
            <div className="event-actions">
              <Link to={`/events/edit/${id}`} className="edit-btn">
                <FaEdit /> Edit Event
              </Link>
              <button onClick={handleDelete} className="delete-btn">
                <FaTrash /> Delete Event
              </button>
            </div>
          )}
        </div>

        <div className="event-content">
          <div className="event-main">
            <div className="event-status">
              <span className={`status-badge ${isUpcoming ? 'upcoming' : 'past'}`}>
                {isUpcoming ? 'Upcoming' : 'Past Event'}
              </span>
            </div>

            <h1 className="event-title">{currentEvent.title}</h1>
            
            {currentEvent.description && (
              <div className="event-description">
                <p>{currentEvent.description}</p>
              </div>
            )}

            <div className="event-meta-grid">
              <div className="meta-card">
                <div className="meta-icon">
                  <FaClock />
                </div>
                <div className="meta-content">
                  <h4>Date & Time</h4>
                  <p>{formatDate(currentEvent.date)}</p>
                </div>
              </div>

              <div className="meta-card">
                <div className="meta-icon">
                  <FaMapMarkerAlt />
                </div>
                <div className="meta-content">
                  <h4>Location</h4>
                  <p>{currentEvent.location}</p>
                </div>
              </div>

              <div className="meta-card">
                <div className="meta-icon">
                  <FaUsers />
                </div>
                <div className="meta-content">
                  <h4>Attendees</h4>
                  <p>{currentEvent.maxAttendees ? `Max ${currentEvent.maxAttendees}` : 'Unlimited'}</p>
                </div>
              </div>

              <div className="meta-card">
                <div className="meta-icon">
                  <FaTag />
                </div>
                <div className="meta-content">
                  <h4>Category</h4>
                  <p className="category-tag">{currentEvent.category}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="event-sidebar">
            <div className="event-date-card">
              <div className="date-display">
                <span className="day">
                  {new Date(currentEvent.date).getDate()}
                </span>
                <span className="month">
                  {new Date(currentEvent.date).toLocaleDateString('en-US', { month: 'short' })}
                </span>
                <span className="year">
                  {new Date(currentEvent.date).getFullYear()}
                </span>
              </div>
            </div>

            <div className="event-info-card">
              <h3>Event Information</h3>
              <div className="info-list">
                <div className="info-item">
                  <span className="info-label">Created:</span>
                  <span className="info-value">
                    {new Date(currentEvent.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="info-item">
                  <span className="info-label">Updated:</span>
                  <span className="info-value">
                    {new Date(currentEvent.updatedAt).toLocaleDateString()}
                  </span>
                </div>
                {currentEvent.createdBy && (
                  <div className="info-item">
                    <span className="info-label">Created by:</span>
                    <span className="info-value">{currentEvent.createdBy.name}</span>
                  </div>
                )}
              </div>
            </div>

            {isUpcoming && (
              <div className="event-actions-card">
                <h3>Actions</h3>
                <div className="action-buttons">
                  <button className="register-btn">
                    <FaUsers /> Register for Event
                  </button>
                  <button className="share-btn">
                    Share Event
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetails;