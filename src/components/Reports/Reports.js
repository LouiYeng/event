import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { 
  generateEventReport, 
  generateAttendanceReport, 
  generateRevenueReport,
  exportReport 
} from '../../store/slices/reportSlice';
import {
  FaCalendarAlt,
  FaUsers,
  FaDollarSign,
  FaFileExcel,
  FaFilePdf,
  FaSearch
} from 'react-icons/fa';
import './Reports.css';

const Reports = () => {
  const dispatch = useDispatch();
  const { eventReport, attendanceReport, revenueReport, isLoading } = useSelector((state) => state.reports);
  const { events } = useSelector((state) => state.events);
  
  const [activeTab, setActiveTab] = useState('events');
  const [reportFilters, setReportFilters] = useState({
    startDate: '',
    endDate: '',
    eventType: 'all',
    selectedEvent: ''
  });

  const handleFilterChange = (e) => {
    setReportFilters({
      ...reportFilters,
      [e.target.name]: e.target.value
    });
  };

  const generateReport = () => {
    switch (activeTab) {
      case 'events':
        dispatch(generateEventReport({
          startDate: reportFilters.startDate,
          endDate: reportFilters.endDate,
          eventType: reportFilters.eventType === 'all' ? null : reportFilters.eventType
        }));
        break;
      case 'attendance':
        if (reportFilters.selectedEvent) {
          dispatch(generateAttendanceReport({ eventId: reportFilters.selectedEvent }));
        }
        break;
      case 'revenue':
        dispatch(generateRevenueReport({
          startDate: reportFilters.startDate,
          endDate: reportFilters.endDate
        }));
        break;
      default:
        break;
    }
  };

  const exportReportData = (format) => {
    let reportData;
    switch (activeTab) {
      case 'events':
        reportData = eventReport;
        break;
      case 'attendance':
        reportData = attendanceReport;
        break;
      case 'revenue':
        reportData = revenueReport;
        break;
      default:
        return;
    }

    if (reportData) {
      dispatch(exportReport({ reportData, format }));
    }
  };

  const renderEventReport = () => {
    if (!eventReport) return null;

    return (
      <div className="report-content">
        <div className="report-summary">
          <div className="summary-card">
            <div className="summary-icon">
              <FaCalendarAlt />
            </div>
            <div className="summary-content">
              <h3>{eventReport.totalEvents || 0}</h3>
              <p>Total Events</p>
            </div>
          </div>
          
          <div className="summary-card">
            <div className="summary-icon upcoming">
              <FaCalendarAlt />
            </div>
            <div className="summary-content">
              <h3>{eventReport.upcomingEvents || 0}</h3>
              <p>Upcoming Events</p>
            </div>
          </div>
          
          <div className="summary-card">
            <div className="summary-icon completed">
              <FaCalendarAlt />
            </div>
            <div className="summary-content">
              <h3>{eventReport.completedEvents || 0}</h3>
              <p>Completed Events</p>
            </div>
          </div>
        </div>

        <div className="report-chart">
          <h3>Events by Category</h3>
          <div className="chart-placeholder">
            <p>Chart visualization would be implemented here</p>
            <p>Categories: Conference, Workshop, Seminar, etc.</p>
          </div>
        </div>
      </div>
    );
  };

  const renderAttendanceReport = () => {
    if (!attendanceReport) return null;

    return (
      <div className="report-content">
        <div className="report-summary">
          <div className="summary-card">
            <div className="summary-icon">
              <FaUsers />
            </div>
            <div className="summary-content">
              <h3>{attendanceReport.totalAttendees || 0}</h3>
              <p>Total Attendees</p>
            </div>
          </div>
          
          <div className="summary-card">
            <div className="summary-icon confirmed">
              <FaUsers />
            </div>
            <div className="summary-content">
              <h3>{attendanceReport.confirmedAttendees || 0}</h3>
              <p>Confirmed</p>
            </div>
          </div>
          
          <div className="summary-card">
            <div className="summary-icon pending">
              <FaUsers />
            </div>
            <div className="summary-content">
              <h3>{attendanceReport.pendingAttendees || 0}</h3>
              <p>Pending</p>
            </div>
          </div>
        </div>

        <div className="attendees-list">
          <h3>Attendee Details</h3>
          <div className="table-placeholder">
            <p>Attendee list table would be implemented here</p>
          </div>
        </div>
      </div>
    );
  };

  const renderRevenueReport = () => {
    if (!revenueReport) return null;

    return (
      <div className="report-content">
        <div className="report-summary">
          <div className="summary-card">
            <div className="summary-icon revenue">
              <FaDollarSign />
            </div>
            <div className="summary-content">
              <h3>${revenueReport.totalRevenue || 0}</h3>
              <p>Total Revenue</p>
            </div>
          </div>
          
          <div className="summary-card">
            <div className="summary-icon">
              <FaDollarSign />
            </div>
            <div className="summary-content">
              <h3>${revenueReport.averageRevenue || 0}</h3>
              <p>Average per Event</p>
            </div>
          </div>
          
          <div className="summary-card">
            <div className="summary-icon growth">
              <FaDollarSign />
            </div>
            <div className="summary-content">
              <h3>{revenueReport.growthRate || 0}%</h3>
              <p>Growth Rate</p>
            </div>
          </div>
        </div>

        <div className="revenue-chart">
          <h3>Revenue Trend</h3>
          <div className="chart-placeholder">
            <p>Revenue trend chart would be implemented here</p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="reports">
      <div className="reports-container">
        <div className="reports-header">
          <h1>Reports & Analytics</h1>
          <p>Generate and view detailed reports</p>
        </div>

        <div className="reports-tabs">
          <button 
            className={`tab-btn ${activeTab === 'events' ? 'active' : ''}`}
            onClick={() => setActiveTab('events')}
          >
            <FaCalendarAlt /> Events Report
          </button>
          <button 
            className={`tab-btn ${activeTab === 'attendance' ? 'active' : ''}`}
            onClick={() => setActiveTab('attendance')}
          >
            <FaUsers /> Attendance Report
          </button>
          <button 
            className={`tab-btn ${activeTab === 'revenue' ? 'active' : ''}`}
            onClick={() => setActiveTab('revenue')}
          >
            <FaDollarSign /> Revenue Report
          </button>
        </div>

        <div className="reports-filters">
          <div className="filter-group">
            <label>Start Date</label>
            <input
              type="date"
              name="startDate"
              value={reportFilters.startDate}
              onChange={handleFilterChange}
            />
          </div>

          <div className="filter-group">
            <label>End Date</label>
            <input
              type="date"
              name="endDate"
              value={reportFilters.endDate}
              onChange={handleFilterChange}
            />
          </div>

          {activeTab === 'events' && (
            <div className="filter-group">
              <label>Event Type</label>
              <select
                name="eventType"
                value={reportFilters.eventType}
                onChange={handleFilterChange}
              >
                <option value="all">All Types</option>
                <option value="conference">Conference</option>
                <option value="workshop">Workshop</option>
                <option value="seminar">Seminar</option>
                <option value="meeting">Meeting</option>
                <option value="social">Social Event</option>
              </select>
            </div>
          )}

          {activeTab === 'attendance' && (
            <div className="filter-group">
              <label>Select Event</label>
              <select
                name="selectedEvent"
                value={reportFilters.selectedEvent}
                onChange={handleFilterChange}
              >
                <option value="">Choose an event</option>
                {events.map(event => (
                  <option key={event._id} value={event._id}>
                    {event.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button 
            className="generate-btn"
            onClick={generateReport}
            disabled={isLoading}
          >
            <FaSearch /> {isLoading ? 'Generating...' : 'Generate Report'}
          </button>
        </div>

        {(eventReport || attendanceReport || revenueReport) && (
          <div className="export-actions">
            <button 
              className="export-btn excel"
              onClick={() => exportReportData('excel')}
            >
              <FaFileExcel /> Export to Excel
            </button>
            <button 
              className="export-btn pdf"
              onClick={() => exportReportData('pdf')}
            >
              <FaFilePdf /> Export to PDF
            </button>
          </div>
        )}

        <div className="reports-content">
          {activeTab === 'events' && renderEventReport()}
          {activeTab === 'attendance' && renderAttendanceReport()}
          {activeTab === 'revenue' && renderRevenueReport()}
        </div>
      </div>
    </div>
  );
};

export default Reports;