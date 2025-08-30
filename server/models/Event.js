const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Event title is required'],
    trim: true,
    maxlength: [100, 'Event title cannot exceed 100 characters'],
  },
  description: {
    type: String,
    trim: true,
    maxlength: [2000, 'Event description cannot exceed 2000 characters'],
  },
  date: {
    type: Date,
    required: [true, 'Event date is required'],
    validate: {
      validator: function(value) {
        return value > new Date();
      },
      message: 'Event date must be in the future',
    },
  },
  location: {
    type: String,
    required: [true, 'Event location is required'],
    trim: true,
    maxlength: [200, 'Event location cannot exceed 200 characters'],
  },
  category: {
    type: String,
    required: [true, 'Event category is required'],
    enum: ['conference', 'workshop', 'seminar', 'meeting', 'social', 'other'],
    default: 'other',
  },
  maxAttendees: {
    type: Number,
    min: [1, 'Maximum attendees must be at least 1'],
    max: [10000, 'Maximum attendees cannot exceed 10,000'],
  },
  currentAttendees: {
    type: Number,
    default: 0,
    min: [0, 'Current attendees cannot be negative'],
  },
  price: {
    type: Number,
    default: 0,
    min: [0, 'Price cannot be negative'],
  },
  currency: {
    type: String,
    default: 'USD',
    enum: ['USD', 'EUR', 'GBP', 'KES', 'NGN', 'ZAR'],
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'cancelled', 'completed'],
    default: 'draft',
  },
  isPublic: {
    type: Boolean,
    default: true,
  },
  requiresApproval: {
    type: Boolean,
    default: false,
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: [30, 'Tag cannot exceed 30 characters'],
  }],
  images: [{
    url: String,
    alt: String,
    isPrimary: {
      type: Boolean,
      default: false,
    },
  }],
  organizer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Event organizer is required'],
  },
  coOrganizers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  attendees: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    registrationDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['registered', 'confirmed', 'attended', 'cancelled'],
      default: 'registered',
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'refunded', 'failed'],
      default: 'pending',
    },
    notes: String,
  }],
  schedule: [{
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: String,
    startTime: {
      type: Date,
      required: true,
    },
    endTime: {
      type: Date,
      required: true,
    },
    speaker: String,
    location: String,
  }],
  requirements: {
    ageRestriction: {
      min: Number,
      max: Number,
    },
    equipment: [String],
    prerequisites: [String],
    accessibility: {
      wheelchairAccessible: {
        type: Boolean,
        default: false,
      },
      signLanguage: {
        type: Boolean,
        default: false,
      },
      hearingLoop: {
        type: Boolean,
        default: false,
      },
    },
  },
  contact: {
    email: {
      type: String,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please enter a valid email address',
      ],
    },
    phone: String,
    website: String,
  },
  socialMedia: {
    facebook: String,
    twitter: String,
    instagram: String,
    linkedin: String,
  },
  analytics: {
    views: {
      type: Number,
      default: 0,
    },
    registrations: {
      type: Number,
      default: 0,
    },
    cancellations: {
      type: Number,
      default: 0,
    },
    revenue: {
      type: Number,
      default: 0,
    },
  },
  feedback: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true,
    },
    comment: {
      type: String,
      maxlength: [500, 'Feedback comment cannot exceed 500 characters'],
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  }],
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Virtual for average rating
eventSchema.virtual('averageRating').get(function() {
  if (this.feedback.length === 0) return 0;
  const sum = this.feedback.reduce((acc, feedback) => acc + feedback.rating, 0);
  return Math.round((sum / this.feedback.length) * 10) / 10;
});

// Virtual for availability
eventSchema.virtual('availableSpots').get(function() {
  if (!this.maxAttendees) return null;
  return this.maxAttendees - this.currentAttendees;
});

// Virtual for event status based on date
eventSchema.virtual('eventStatus').get(function() {
  const now = new Date();
  if (this.date < now) return 'past';
  if (this.date > now) return 'upcoming';
  return 'ongoing';
});

// Virtual for is full
eventSchema.virtual('isFull').get(function() {
  if (!this.maxAttendees) return false;
  return this.currentAttendees >= this.maxAttendees;
});

// Indexes for better query performance
eventSchema.index({ date: 1 });
eventSchema.index({ category: 1 });
eventSchema.index({ status: 1 });
eventSchema.index({ organizer: 1 });
eventSchema.index({ 'attendees.user': 1 });
eventSchema.index({ tags: 1 });
eventSchema.index({ location: 'text', title: 'text', description: 'text' });

// Pre-save middleware to update analytics
eventSchema.pre('save', function(next) {
  if (this.isModified('attendees')) {
    this.analytics.registrations = this.attendees.filter(
      attendee => attendee.status === 'registered' || attendee.status === 'confirmed'
    ).length;
    
    this.analytics.cancellations = this.attendees.filter(
      attendee => attendee.status === 'cancelled'
    ).length;
    
    this.currentAttendees = this.analytics.registrations;
  }
  next();
});

// Static method to get event statistics
eventSchema.statics.getEventStats = async function(organizerId = null) {
  const matchStage = organizerId ? { organizer: mongoose.Types.ObjectId(organizerId) } : {};
  
  const stats = await this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalEvents: { $sum: 1 },
        upcomingEvents: {
          $sum: {
            $cond: [{ $gt: ['$date', new Date()] }, 1, 0]
          }
        },
        pastEvents: {
          $sum: {
            $cond: [{ $lt: ['$date', new Date()] }, 1, 0]
          }
        },
        totalAttendees: { $sum: '$currentAttendees' },
        totalRevenue: { $sum: '$analytics.revenue' },
        averageAttendeesPerEvent: { $avg: '$currentAttendees' },
      }
    }
  ]);

  const categoryStats = await this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: '$category',
        count: { $sum: 1 },
        totalAttendees: { $sum: '$currentAttendees' },
      }
    }
  ]);

  return {
    overview: stats[0] || {
      totalEvents: 0,
      upcomingEvents: 0,
      pastEvents: 0,
      totalAttendees: 0,
      totalRevenue: 0,
      averageAttendeesPerEvent: 0,
    },
    categoryBreakdown: categoryStats,
  };
};

// Static method to find events by date range
eventSchema.statics.findByDateRange = function(startDate, endDate, filters = {}) {
  const query = {
    date: {
      $gte: new Date(startDate),
      $lte: new Date(endDate),
    },
    ...filters,
  };
  
  return this.find(query).populate('organizer', 'firstName lastName email');
};

// Static method to search events
eventSchema.statics.searchEvents = function(searchTerm, filters = {}) {
  const query = {
    $and: [
      {
        $or: [
          { title: { $regex: searchTerm, $options: 'i' } },
          { description: { $regex: searchTerm, $options: 'i' } },
          { location: { $regex: searchTerm, $options: 'i' } },
          { tags: { $in: [new RegExp(searchTerm, 'i')] } },
        ]
      },
      filters,
    ]
  };
  
  return this.find(query).populate('organizer', 'firstName lastName email');
};

// Instance method to register user for event
eventSchema.methods.registerUser = function(userId, paymentStatus = 'pending') {
  // Check if user is already registered
  const existingRegistration = this.attendees.find(
    attendee => attendee.user.toString() === userId.toString()
  );
  
  if (existingRegistration) {
    throw new Error('User is already registered for this event');
  }
  
  // Check if event is full
  if (this.isFull) {
    throw new Error('Event is full');
  }
  
  // Add user to attendees
  this.attendees.push({
    user: userId,
    paymentStatus,
  });
  
  return this.save();
};

// Instance method to unregister user from event
eventSchema.methods.unregisterUser = function(userId) {
  this.attendees = this.attendees.filter(
    attendee => attendee.user.toString() !== userId.toString()
  );
  
  return this.save();
};

module.exports = mongoose.model('Event', eventSchema);