# Event Management Platform - Backend API

This is the backend API for the Event Management Platform, built with Node.js, Express.js, and MongoDB.

## 🚀 Quick Start

### Prerequisites
- Node.js (v16.0.0 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Installation
```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Edit .env with your configuration
# Start development server
npm run dev

# Start production server
npm start
```

## 📁 Project Structure

```
server/
├── middleware/          # Custom middleware
│   ├── auth.js         # Authentication & authorization
│   └── errorHandler.js # Global error handling
├── models/             # Database models
│   ├── User.js         # User model
│   └── Event.js        # Event model
├── routes/             # API routes
│   ├── auth.js         # Authentication routes
│   ├── events.js       # Event management routes
│   ├── reports.js      # Reporting routes
│   └── users.js        # User management routes
├── .env.example        # Environment variables template
├── package.json        # Dependencies and scripts
├── server.js           # Main server file
└── README.md          # This file
```

## 🔐 Authentication & Authorization

### JWT Authentication
- Tokens expire in 30 days (configurable)
- Secure HTTP-only cookies in production
- Password reset tokens expire in 10 minutes

### Role-Based Access Control
- **Admin**: Full system access
- **Employee**: Event management and reporting
- **Client**: Event viewing and registration

### Security Features
- Password hashing with bcrypt (12 rounds)
- Rate limiting (100 requests per 15 minutes)
- Input validation and sanitization
- CORS protection
- Security headers with Helmet
- MongoDB injection protection

## 📊 API Endpoints

### Health Check
```
GET /api/health
```

### Authentication
```
POST /api/auth/register          # User registration
POST /api/auth/login             # User login
GET  /api/auth/me                # Get current user
POST /api/auth/forgot-password   # Request password reset
PUT  /api/auth/reset-password/:token # Reset password
PUT  /api/auth/updatedetails     # Update user details
PUT  /api/auth/updatepassword    # Update password
GET  /api/auth/logout            # Logout user
```

### Events
```
GET    /api/events               # Get all events (with filters)
GET    /api/events/:id           # Get single event
POST   /api/events               # Create event (Admin/Employee)
PUT    /api/events/:id           # Update event (Admin/Employee/Owner)
DELETE /api/events/:id           # Delete event (Admin/Employee/Owner)
POST   /api/events/:id/register  # Register for event
DELETE /api/events/:id/register  # Unregister from event
POST   /api/events/:id/feedback  # Add event feedback
GET    /api/events/my/organized  # Get my organized events
GET    /api/events/my/registered # Get my registered events
```

### Reports (Admin/Employee only)
```
POST /api/reports/events         # Generate events report
GET  /api/reports/attendance/:id # Get attendance report
POST /api/reports/revenue        # Generate revenue report
GET  /api/reports/dashboard      # Get dashboard analytics
POST /api/reports/export         # Export report data
```

### Users (Admin only)
```
GET    /api/users                # Get all users
GET    /api/users/:id            # Get single user
POST   /api/users                # Create user
PUT    /api/users/:id            # Update user
DELETE /api/users/:id            # Delete user
GET    /api/users/stats/overview # Get user statistics
PATCH  /api/users/bulk           # Bulk update users
```

## 🗄️ Database Models

### User Model
```javascript
{
  firstName: String,
  lastName: String,
  email: String (unique),
  password: String (hashed),
  role: ['admin', 'employee', 'client'],
  isActive: Boolean,
  lastLogin: Date,
  emailVerified: Boolean,
  preferences: {
    notifications: Object,
    theme: String,
    language: String
  },
  // ... additional fields
}
```

### Event Model
```javascript
{
  title: String,
  description: String,
  date: Date,
  location: String,
  category: ['conference', 'workshop', 'seminar', 'meeting', 'social', 'other'],
  maxAttendees: Number,
  currentAttendees: Number,
  price: Number,
  status: ['draft', 'published', 'cancelled', 'completed'],
  organizer: ObjectId (User),
  attendees: [AttendeeSchema],
  analytics: Object,
  feedback: [FeedbackSchema],
  // ... additional fields
}
```

## 🔧 Configuration

### Environment Variables
```env
# Server
NODE_ENV=development
PORT=5000

# Database
MONGODB_URI=mongodb://localhost:27017/eventmanagement

# JWT
JWT_SECRET=your_jwt_secret
JWT_EXPIRE=30d

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_EMAIL=your_email@gmail.com
SMTP_PASSWORD=your_password

# Client
CLIENT_URL=http://localhost:3000
```

## 🚀 Deployment

### Production Checklist
- [ ] Set NODE_ENV=production
- [ ] Configure production database
- [ ] Set secure JWT secret
- [ ] Configure email service
- [ ] Set up SSL certificates
- [ ] Configure CORS origins
- [ ] Set up monitoring and logging
- [ ] Configure backup strategy

### Recommended Services
- **Database**: MongoDB Atlas
- **Hosting**: Heroku, AWS EC2, DigitalOcean
- **Email**: SendGrid, AWS SES
- **Monitoring**: Sentry, New Relic
- **Logging**: Winston, Loggly

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch
```

## 📝 API Response Format

### Success Response
```json
{
  "success": true,
  "data": { ... },
  "count": 10,
  "pagination": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message",
  "errors": [ ... ]
}
```

## 🔍 Logging

The application uses Morgan for HTTP request logging:
- Development: 'dev' format
- Production: 'combined' format

## 🛡️ Security Best Practices

1. **Input Validation**: All inputs validated with express-validator
2. **Rate Limiting**: Prevents brute force attacks
3. **CORS**: Configured for specific origins
4. **Helmet**: Adds security headers
5. **Password Security**: Bcrypt with 12 salt rounds
6. **JWT Security**: Secure token handling
7. **Database Security**: Mongoose provides injection protection

## 🐛 Error Handling

Centralized error handling with:
- Custom error classes
- Mongoose error handling
- JWT error handling
- Validation error handling
- Development vs production error responses

## 📈 Performance Optimization

- Database indexing for frequently queried fields
- Compression middleware for responses
- Pagination for large datasets
- Efficient aggregation pipelines
- Connection pooling with Mongoose

## 🔄 API Versioning

Currently using v1 API. Future versions can be added with:
```
/api/v1/...
/api/v2/...
```

## 📞 Support

For backend-specific issues:
1. Check server logs
2. Verify environment configuration
3. Test database connectivity
4. Check API endpoint documentation
5. Contact the development team

---

**©2025 Louis Mwangi Muhoro. All rights reserved.**