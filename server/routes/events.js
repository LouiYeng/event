const express = require('express');
const { body, query, validationResult } = require('express-validator');
const Event = require('../models/Event');
const { protect, authorize, checkOwnership, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// @desc    Get all events
// @route   GET /api/events
// @access  Public (with optional auth for personalized results)
router.get('/', optionalAuth, [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('category')
    .optional()
    .isIn(['conference', 'workshop', 'seminar', 'meeting', 'social', 'other'])
    .withMessage('Invalid category'),
  query('status')
    .optional()
    .isIn(['draft', 'published', 'cancelled', 'completed'])
    .withMessage('Invalid status'),
  query('search')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Search term must be between 1 and 100 characters'),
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

    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;

    // Build query
    let query = {};

    // Only show published events to non-authenticated users
    if (!req.user) {
      query.status = 'published';
      query.isPublic = true;
    }

    // Filter by category
    if (req.query.category) {
      query.category = req.query.category;
    }

    // Filter by status (only for authenticated users)
    if (req.query.status && req.user) {
      query.status = req.query.status;
    }

    // Filter by date range
    if (req.query.startDate && req.query.endDate) {
      query.date = {
        $gte: new Date(req.query.startDate),
        $lte: new Date(req.query.endDate),
      };
    }

    // Search functionality
    if (req.query.search) {
      query.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } },
        { location: { $regex: req.query.search, $options: 'i' } },
        { tags: { $in: [new RegExp(req.query.search, 'i')] } },
      ];
    }

    // Execute query
    const events = await Event.find(query)
      .populate('organizer', 'firstName lastName email')
      .populate('coOrganizers', 'firstName lastName email')
      .sort({ date: 1 })
      .limit(limit * 1)
      .skip(startIndex);

    // Get total count for pagination
    const total = await Event.countDocuments(query);

    // Pagination result
    const pagination = {};

    if (startIndex + limit < total) {
      pagination.next = {
        page: page + 1,
        limit,
      };
    }

    if (startIndex > 0) {
      pagination.prev = {
        page: page - 1,
        limit,
      };
    }

    res.status(200).json({
      success: true,
      count: events.length,
      total,
      pagination,
      data: events,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Get single event
// @route   GET /api/events/:id
// @access  Public
router.get('/:id', async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('organizer', 'firstName lastName email')
      .populate('coOrganizers', 'firstName lastName email')
      .populate('attendees.user', 'firstName lastName email')
      .populate('feedback.user', 'firstName lastName');

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    // Check if event is public or user has access
    if (!event.isPublic && event.status !== 'published') {
      if (!req.user || (req.user.role !== 'admin' && req.user.role !== 'employee' && 
          event.organizer._id.toString() !== req.user._id.toString())) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to view this event',
        });
      }
    }

    // Increment view count
    event.analytics.views += 1;
    await event.save({ validateBeforeSave: false });

    res.status(200).json({
      success: true,
      data: event,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Create new event
// @route   POST /api/events
// @access  Private (Admin, Employee)
router.post('/', protect, authorize('admin', 'employee'), [
  body('title')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Title must be between 3 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters'),
  body('date')
    .isISO8601()
    .withMessage('Please provide a valid date')
    .custom((value) => {
      if (new Date(value) <= new Date()) {
        throw new Error('Event date must be in the future');
      }
      return true;
    }),
  body('location')
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Location must be between 3 and 200 characters'),
  body('category')
    .isIn(['conference', 'workshop', 'seminar', 'meeting', 'social', 'other'])
    .withMessage('Invalid category'),
  body('maxAttendees')
    .optional()
    .isInt({ min: 1, max: 10000 })
    .withMessage('Max attendees must be between 1 and 10,000'),
  body('price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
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

    // Add organizer to req.body
    req.body.organizer = req.user.id;
    
    // Set status to published for development
    if (!req.body.status) {
      req.body.status = 'published';
    }

    const event = await Event.create(req.body);

    // Populate organizer info
    await event.populate('organizer', 'firstName lastName email');

    res.status(201).json({
      success: true,
      data: event,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Update event
// @route   PUT /api/events/:id
// @access  Private (Admin, Employee, Owner)
router.put('/:id', protect, checkOwnership(Event), [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Title must be between 3 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Description cannot exceed 2000 characters'),
  body('date')
    .optional()
    .isISO8601()
    .withMessage('Please provide a valid date')
    .custom((value) => {
      if (new Date(value) <= new Date()) {
        throw new Error('Event date must be in the future');
      }
      return true;
    }),
  body('location')
    .optional()
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Location must be between 3 and 200 characters'),
  body('category')
    .optional()
    .isIn(['conference', 'workshop', 'seminar', 'meeting', 'social', 'other'])
    .withMessage('Invalid category'),
  body('maxAttendees')
    .optional()
    .isInt({ min: 1, max: 10000 })
    .withMessage('Max attendees must be between 1 and 10,000'),
  body('price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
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

    const event = await Event.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('organizer', 'firstName lastName email');

    res.status(200).json({
      success: true,
      data: event,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Delete event
// @route   DELETE /api/events/:id
// @access  Private (Admin, Employee, Owner)
router.delete('/:id', protect, checkOwnership(Event), async (req, res, next) => {
  try {
    await Event.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Event deleted successfully',
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Register for event
// @route   POST /api/events/:id/register
// @access  Private
router.post('/:id/register', protect, async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    if (event.status !== 'published') {
      return res.status(400).json({
        success: false,
        message: 'Cannot register for unpublished event',
      });
    }

    if (new Date(event.date) <= new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot register for past events',
      });
    }

    // Check if user is already registered
    const existingRegistration = event.attendees.find(
      attendee => attendee.user.toString() === req.user.id.toString()
    );

    if (existingRegistration) {
      return res.status(400).json({
        success: false,
        message: 'Already registered for this event',
      });
    }

    // Check if event is full
    if (event.maxAttendees && event.currentAttendees >= event.maxAttendees) {
      return res.status(400).json({
        success: false,
        message: 'Event is full',
      });
    }

    // Register user
    event.attendees.push({
      user: req.user.id,
      status: event.requiresApproval ? 'registered' : 'confirmed',
      paymentStatus: event.price > 0 ? 'pending' : 'paid',
    });

    await event.save();

    res.status(200).json({
      success: true,
      message: 'Successfully registered for event',
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Unregister from event
// @route   DELETE /api/events/:id/register
// @access  Private
router.delete('/:id/register', protect, async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    // Check if user is registered
    const registrationIndex = event.attendees.findIndex(
      attendee => attendee.user.toString() === req.user.id.toString()
    );

    if (registrationIndex === -1) {
      return res.status(400).json({
        success: false,
        message: 'Not registered for this event',
      });
    }

    // Remove registration
    event.attendees.splice(registrationIndex, 1);
    await event.save();

    res.status(200).json({
      success: true,
      message: 'Successfully unregistered from event',
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Add feedback to event
// @route   POST /api/events/:id/feedback
// @access  Private
router.post('/:id/feedback', protect, [
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('comment')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Comment cannot exceed 500 characters'),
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

    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found',
      });
    }

    // Check if event is completed
    if (new Date(event.date) > new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot provide feedback for future events',
      });
    }

    // Check if user attended the event
    const attendance = event.attendees.find(
      attendee => attendee.user.toString() === req.user.id.toString() &&
                  attendee.status === 'attended'
    );

    if (!attendance) {
      return res.status(400).json({
        success: false,
        message: 'Only attendees can provide feedback',
      });
    }

    // Check if user already provided feedback
    const existingFeedback = event.feedback.find(
      feedback => feedback.user.toString() === req.user.id.toString()
    );

    if (existingFeedback) {
      return res.status(400).json({
        success: false,
        message: 'Feedback already provided for this event',
      });
    }

    // Add feedback
    event.feedback.push({
      user: req.user.id,
      rating: req.body.rating,
      comment: req.body.comment,
    });

    await event.save();

    res.status(200).json({
      success: true,
      message: 'Feedback added successfully',
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Get my events (as organizer)
// @route   GET /api/events/my/organized
// @access  Private (Admin, Employee)
router.get('/my/organized', protect, authorize('admin', 'employee'), async (req, res, next) => {
  try {
    const events = await Event.find({ organizer: req.user.id })
      .populate('organizer', 'firstName lastName email')
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      count: events.length,
      data: events,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Get my registered events
// @route   GET /api/events/my/registered
// @access  Private
router.get('/my/registered', protect, async (req, res, next) => {
  try {
    const events = await Event.find({
      'attendees.user': req.user.id,
    })
      .populate('organizer', 'firstName lastName email')
      .sort({ date: 1 });

    // Filter to only show user's registration details
    const userEvents = events.map(event => {
      const userRegistration = event.attendees.find(
        attendee => attendee.user.toString() === req.user.id.toString()
      );
      
      return {
        ...event.toObject(),
        userRegistration,
      };
    });

    res.status(200).json({
      success: true,
      count: userEvents.length,
      data: userEvents,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;