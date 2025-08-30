import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { createEvent, updateEvent, fetchEventById } from '../../store/slices/eventSlice';
import { 
  FaCalendarAlt, 
  FaMapMarkerAlt, 
  FaClock, 
  FaUsers, 
  FaFileAlt,
  FaSave,
  FaTimes
} from 'react-icons/fa';
import './Events.css';

const EventForm = () => {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentEvent, isLoading } = useSelector((state) => state.events);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    location: '',
    maxAttendees: '',
    category: 'conference',
  });

  useEffect(() => {
    if (isEditing && id) {
      dispatch(fetchEventById(id));
    }
  }, [dispatch, id, isEditing]);

  useEffect(() => {
    if (isEditing && currentEvent) {
      setFormData({
        title: currentEvent.title || '',
        description: currentEvent.description || '',
        date: currentEvent.date ? new Date(currentEvent.date).toISOString().slice(0, 16) : '',
        location: currentEvent.location || '',
        maxAttendees: currentEvent.maxAttendees || '',
        category: currentEvent.category || 'conference',
      });
    }
  }, [currentEvent, isEditing]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const eventData = {
      ...formData,
      maxAttendees: formData.maxAttendees ? parseInt(formData.maxAttendees) : null,
    };

    if (isEditing) {
      dispatch(updateEvent({ id, eventData })).then((result) => {
        if (result.type === 'events/updateEvent/fulfilled') {
          navigate(`/events/${id}`);
        }
      });
    } else {
      dispatch(createEvent(eventData)).then((result) => {
        if (result.type === 'events/createEvent/fulfilled') {
          navigate('/events');
        }
      });
    }
  };

  const handleCancel = () => {
    navigate(isEditing ? `/events/${id}` : '/events');
  };

  return (
    <div className="event-form">
      <div className="form-container">
        <div className="form-header">
          <h1>{isEditing ? 'Edit Event' : 'Create New Event'}</h1>
          <p>{isEditing ? 'Update event details' : 'Fill in the event information'}</p>
        </div>

        <form onSubmit={handleSubmit} className="event-form-content">
          <div className="form-section">
            <h3>Basic Information</h3>
            
            <div className="form-group">
              <label htmlFor="title">Event Title *</label>
              <div className="input-wrapper">
                <FaCalendarAlt className="input-icon" />
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Enter event title"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="description">Description</label>
              <div className="input-wrapper">
                <FaFileAlt className="input-icon textarea-icon" />
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Enter event description"
                  rows="4"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="category">Category</label>
                <div className="input-wrapper">
                  <FaCalendarAlt className="input-icon" />
                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                  >
                    <option value="conference">Conference</option>
                    <option value="workshop">Workshop</option>
                    <option value="seminar">Seminar</option>
                    <option value="meeting">Meeting</option>
                    <option value="social">Social Event</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="maxAttendees">Max Attendees</label>
                <div className="input-wrapper">
                  <FaUsers className="input-icon" />
                  <input
                    type="number"
                    id="maxAttendees"
                    name="maxAttendees"
                    value={formData.maxAttendees}
                    onChange={handleChange}
                    placeholder="Leave empty for unlimited"
                    min="1"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3>Date & Location</h3>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="date">Date & Time *</label>
                <div className="input-wrapper">
                  <FaClock className="input-icon" />
                  <input
                    type="datetime-local"
                    id="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="location">Location *</label>
                <div className="input-wrapper">
                  <FaMapMarkerAlt className="input-icon" />
                  <input
                    type="text"
                    id="location"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="Enter event location"
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="cancel-btn"
              onClick={handleCancel}
            >
              <FaTimes /> Cancel
            </button>
            <button
              type="submit"
              className="save-btn"
              disabled={isLoading}
            >
              <FaSave /> {isLoading ? 'Saving...' : (isEditing ? 'Update Event' : 'Create Event')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EventForm;