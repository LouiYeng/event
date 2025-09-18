const express = require('express');
const { query, validationResult } = require('express-validator');
const Event = require('../models/Event');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Generate events report
// @route   POST /api/reports/events
// @access  Private (Admin, Employee)
router.post('/events', protect, authorize('admin', 'employee'), [
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('Start date must be a valid date'),
  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('End date must be a valid date'),
  query('category')
    .optional()
    .isIn(['conference', 'workshop', 'seminar', 'meeting', 'social', 'other'])
    .withMessage('Invalid category'),
], async (req, res, next) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { startDate, endDate, category } = req.body;

    // Build query filters
    let filters = {};

    // Date range filter
    if (startDate && endDate) {
      filters.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    } else if (startDate) {
      filters.date = { $gte: new Date(startDate) };
    } else if (endDate) {
      filters.date = { $lte: new Date(endDate) };
    }

    // Category filter
    if (category) {
      filters.category = category;
    }

    // Role-based filtering
    if (req.user.role === 'employee') {
      filters.organizer = req.user.id;
    }

    // Get basic event statistics
    const totalEvents = await Event.countDocuments(filters);
    const upcomingEvents = await Event.countDocuments({
      ...filters,
      date: { $gte: new Date() },
    });
    const pastEvents = await Event.countDocuments({
      ...filters,
      date: { $lt: new Date() },
    });

    // Get events by category
    const eventsByCategory = await Event.aggregate([
      { $match: filters },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          totalAttendees: { $sum: '$currentAttendees' },
          averageAttendees: { $avg: '$currentAttendees' },
          totalRevenue: { $sum: '$analytics.revenue' },
        },
      },
      { $sort: { count: -1 } },
    ]);

    // Get events by status
    const eventsByStatus = await Event.aggregate([
      { $match: filters },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    // Get monthly event distribution
    const monthlyDistribution = await Event.aggregate([
      { $match: filters },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
          },
          count: { $sum: 1 },
          totalAttendees: { $sum: '$currentAttendees' },
          totalRevenue: { $sum: '$analytics.revenue' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // Get top performing events
    const topEvents = await Event.find(filters)
      .sort({ 'analytics.views': -1, currentAttendees: -1 })
      .limit(10)
      .populate('organizer', 'firstName lastName')
      .select('title date location currentAttendees analytics averageRating');

    // Calculate overall statistics
    const overallStats = await Event.aggregate([
      { $match: filters },
      {
        $group: {
          _id: null,
          totalAttendees: { $sum: '$currentAttendees' },
          totalRevenue: { $sum: '$analytics.revenue' },
          totalViews: { $sum: '$analytics.views' },
          averageAttendees: { $avg: '$currentAttendees' },
          averageRevenue: { $avg: '$analytics.revenue' },
        },
      },
    ]);

    const report = {
      summary: {
        totalEvents,
        upcomingEvents,
        pastEvents,
        completedEvents: pastEvents,
        ...overallStats[0],
      },
      categoryBreakdown: eventsByCategory,
      statusBreakdown: eventsByStatus,
      monthlyDistribution,
      topPerformingEvents: topEvents,
      generatedAt: new Date(),
      generatedBy: {
        id: req.user.id,
        name: `${req.user.firstName} ${req.user.lastName}`,
        role: req.user.role,
      },
      filters: {
        startDate,
        endDate,
        category,
      },
    };

    res.status(200).json({
      success: true,
      data: report,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Generate attendance report for specific event
// @route   GET /api/reports/attendance/:eventId
// @access  Private (Admin, Employee, Event Owner)
router.get('/attendance/:eventId', protect, authorize('admin', 'employee'), async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.eventId)
      .populate('attendees.user', 'firstName lastName email phone')
      .populate('organizer', 'firstName lastName email');

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    // Check if user has access to this event
    if (req.user.role === 'employee' && event.organizer._id.toString() !== req.user.id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this event\'s attendance',
      });
    }

    // Calculate attendance statistics
    const totalRegistrations = event.attendees.length;
    const confirmedAttendees = event.attendees.filter(a => a.status === 'confirmed').length;
    const attendedCount = event.attendees.filter(a => a.status === 'attended').length;
    const cancelledCount = event.attendees.filter(a => a.status === 'cancelled').length;
    const pendingCount = event.attendees.filter(a => a.status === 'registered').length;

    // Payment statistics
    const paidCount = event.attendees.filter(a => a.paymentStatus === 'paid').length;
    const pendingPayments = event.attendees.filter(a => a.paymentStatus === 'pending').length;
    const failedPayments = event.attendees.filter(a => a.paymentStatus === 'failed').length;

    // Registration timeline
    const registrationTimeline = await Event.aggregate([
      { $match: { _id: event._id } },
      { $unwind: '$attendees' },
      {
        $group: {
          _id: {
            $dateToString: {
              format: '%Y-%m-%d',
              date: '$attendees.registrationDate',
            },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const report = {
      event: {
        id: event._id,
        title: event.title,
        date: event.date,
        location: event.location,
        maxAttendees: event.maxAttendees,
        organizer: event.organizer,
      },
      statistics: {
        totalRegistrations,
        confirmedAttendees,
        attendedCount,
        cancelledCount,
        pendingCount,
        attendanceRate: totalRegistrations > 0 ? (attendedCount / totalRegistrations * 100).toFixed(2) : 0,
        confirmationRate: totalRegistrations > 0 ? (confirmedAttendees / totalRegistrations * 100).toFixed(2) : 0,
        cancellationRate: totalRegistrations > 0 ? (cancelledCount / totalRegistrations * 100).toFixed(2) : 0,
      },
      paymentStatistics: {
        paidCount,
        pendingPayments,
        failedPayments,
        paymentRate: totalRegistrations > 0 ? (paidCount / totalRegistrations * 100).toFixed(2) : 0,
      },
      registrationTimeline,
      attendees: event.attendees.map(attendee => ({
        user: attendee.user,
        registrationDate: attendee.registrationDate,
        status: attendee.status,
        paymentStatus: attendee.paymentStatus,
        notes: attendee.notes,
      })),
      generatedAt: new Date(),
      generatedBy: {
        id: req.user.id,
        name: `${req.user.firstName} ${req.user.lastName}`,
        role: req.user.role,
      },
    };

    res.status(200).json({
      success: true,
      data: report,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Generate revenue report
// @route   POST /api/reports/revenue
// @access  Private (Admin, Employee)
router.post('/revenue', protect, authorize('admin', 'employee'), [
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('Start date must be a valid date'),
  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('End date must be a valid date'),
], async (req, res, next) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { startDate, endDate } = req.body;

    // Build query filters
    let filters = {};

    // Date range filter
    if (startDate && endDate) {
      filters.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    // Role-based filtering
    if (req.user.role === 'employee') {
      filters.organizer = req.user.id;
    }

    // Get revenue statistics
    const revenueStats = await Event.aggregate([
      { $match: filters },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$analytics.revenue' },
          totalEvents: { $sum: 1 },
          totalAttendees: { $sum: '$currentAttendees' },
          averageRevenuePerEvent: { $avg: '$analytics.revenue' },
          averageRevenuePerAttendee: {
            $avg: {
              $cond: [
                { $gt: ['$currentAttendees', 0] },
                { $divide: ['$analytics.revenue', '$currentAttendees'] },
                0,
              ],
            },
          },
        },
      },
    ]);

    // Revenue by category
    const revenueByCategory = await Event.aggregate([
      { $match: filters },
      {
        $group: {
          _id: '$category',
          totalRevenue: { $sum: '$analytics.revenue' },
          eventCount: { $sum: 1 },
          totalAttendees: { $sum: '$currentAttendees' },
          averageRevenue: { $avg: '$analytics.revenue' },
        },
      },
      { $sort: { totalRevenue: -1 } },
    ]);

    // Monthly revenue trend
    const monthlyRevenue = await Event.aggregate([
      { $match: filters },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
          },
          totalRevenue: { $sum: '$analytics.revenue' },
          eventCount: { $sum: 1 },
          totalAttendees: { $sum: '$currentAttendees' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // Top revenue generating events
    const topRevenueEvents = await Event.find(filters)
      .sort({ 'analytics.revenue': -1 })
      .limit(10)
      .populate('organizer', 'firstName lastName')
      .select('title date location analytics.revenue currentAttendees price');

    // Calculate growth rate (if we have previous period data)
    let growthRate = 0;
    if (startDate && endDate) {
      const periodLength = new Date(endDate) - new Date(startDate);
      const previousStartDate = new Date(new Date(startDate) - periodLength);
      const previousEndDate = new Date(startDate);

      const previousPeriodRevenue = await Event.aggregate([
        {
          $match: {
            ...filters,
            date: {
              $gte: previousStartDate,
              $lt: previousEndDate,
            },
          },
        },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$analytics.revenue' },
          },
        },
      ]);

      if (previousPeriodRevenue.length > 0 && previousPeriodRevenue[0].totalRevenue > 0) {
        const currentRevenue = revenueStats[0]?.totalRevenue || 0;
        const previousRevenue = previousPeriodRevenue[0].totalRevenue;
        growthRate = ((currentRevenue - previousRevenue) / previousRevenue * 100).toFixed(2);
      }
    }

    const report = {
      summary: {
        ...revenueStats[0],
        growthRate: parseFloat(growthRate),
      },
      categoryBreakdown: revenueByCategory,
      monthlyTrend: monthlyRevenue,
      topRevenueEvents,
      generatedAt: new Date(),
      generatedBy: {
        id: req.user.id,
        name: `${req.user.firstName} ${req.user.lastName}`,
        role: req.user.role,
      },
      filters: {
        startDate,
        endDate,
      },
    };

    res.status(200).json({
      success: true,
      data: report,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Get dashboard analytics
// @route   GET /api/reports/dashboard
// @access  Private (Admin, Employee)
router.get('/dashboard', protect, authorize('admin', 'employee'), async (req, res, next) => {
  try {
    // Role-based filtering
    let filters = {};
    if (req.user.role === 'employee') {
      filters.organizer = req.user.id;
    }

    // Get current date for time-based queries
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    // Basic statistics
    const totalEvents = await Event.countDocuments(filters);
    const upcomingEvents = await Event.countDocuments({
      ...filters,
      date: { $gte: now },
    });
    const thisMonthEvents = await Event.countDocuments({
      ...filters,
      date: { $gte: startOfMonth },
    });

    // Revenue statistics
    const revenueStats = await Event.aggregate([
      { $match: filters },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$analytics.revenue' },
          totalAttendees: { $sum: '$currentAttendees' },
        },
      },
    ]);

    // This month's revenue
    const thisMonthRevenue = await Event.aggregate([
      {
        $match: {
          ...filters,
          date: { $gte: startOfMonth },
        },
      },
      {
        $group: {
          _id: null,
          revenue: { $sum: '$analytics.revenue' },
          attendees: { $sum: '$currentAttendees' },
        },
      },
    ]);

    // Recent events
    const recentEvents = await Event.find(filters)
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('organizer', 'firstName lastName')
      .select('title date location currentAttendees status');

    // Upcoming events
    const upcomingEventsList = await Event.find({
      ...filters,
      date: { $gte: now },
    })
      .sort({ date: 1 })
      .limit(5)
      .populate('organizer', 'firstName lastName')
      .select('title date location currentAttendees maxAttendees');

    // Category distribution
    const categoryStats = await Event.aggregate([
      { $match: filters },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          attendees: { $sum: '$currentAttendees' },
        },
      },
      { $sort: { count: -1 } },
    ]);

    const analytics = {
      overview: {
        totalEvents,
        upcomingEvents,
        thisMonthEvents,
        totalRevenue: revenueStats[0]?.totalRevenue || 0,
        totalAttendees: revenueStats[0]?.totalAttendees || 0,
        thisMonthRevenue: thisMonthRevenue[0]?.revenue || 0,
        thisMonthAttendees: thisMonthRevenue[0]?.attendees || 0,
      },
      recentEvents,
      upcomingEvents: upcomingEventsList,
      categoryDistribution: categoryStats,
      generatedAt: now,
    };

    res.status(200).json({
      success: true,
      data: analytics,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Export report data
// @route   POST /api/reports/export
// @access  Private (Admin, Employee)
router.post('/export', protect, authorize('admin', 'employee'), async (req, res, next) => {
  try {
    const { reportData, format } = req.body;

    if (!reportData || !format) {
      return res.status(400).json({
        success: false,
        message: 'Report data and format are required',
      });
    }

    if (!['csv', 'json', 'pdf'].includes(format)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid format. Supported formats: csv, json, pdf',
      });
    }

    let fileName = `report_${Date.now()}`;

    if (format === 'csv') {
      const { Parser } = require('json2csv');
      const fields = ['summary.totalEvents', 'summary.upcomingEvents', 'summary.completedEvents', 'summary.totalRevenue', 'summary.totalAttendees'];
      const opts = { fields };
      const parser = new Parser(opts);
      const csv = parser.parse(reportData);

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${fileName}.csv"`);
      res.send(csv);
    } else if (format === 'json') {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="${fileName}.json"`);
      res.send(JSON.stringify(reportData, null, 2));
    } else if (format === 'pdf') {
      const PDFDocument = require('pdfkit');
      const doc = new PDFDocument();

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${fileName}.pdf"`);

      doc.pipe(res);

      doc.fontSize(20).text('Report Export', { align: 'center' });
      doc.moveDown();

      if (reportData.summary) {
        doc.fontSize(14).text('Summary:');
        Object.keys(reportData.summary).forEach(key => {
          doc.fontSize(12).text(`${key}: ${reportData.summary[key]}`);
        });
      }

      doc.end();
    }
  } catch (error) {
    next(error);
  }
});

module.exports = router;