# Event Management Platform

A comprehensive, secure, and responsive event management platform built with React, Redux, Node.js, and MongoDB. This platform supports three user roles (admin, employee, client) with role-based access control, event management, reporting capabilities, and a modern dark/light theme toggle.

## 🚀 Features

### Core Features
- **User Authentication & Authorization**
  - JWT-based authentication
  - Role-based access control (Admin, Employee, Client)
  - Secure password reset functionality
  - Email verification

- **Event Management**
  - Create, read, update, delete events
  - Event registration and attendance tracking
  - Event categories and filtering
  - Search functionality
  - Event feedback and ratings

- **Reporting & Analytics**
  - Event reports with statistics
  - Attendance reports
  - Revenue reports
  - Dashboard analytics
  - Export functionality (CSV, PDF, JSON)

- **User Interface**
  - Responsive design for all devices
  - Dark/Light theme toggle with lightbulb icon
  - Modern, intuitive user interface
  - Accessibility features

### Technical Features
- **Security**
  - Input validation and sanitization
  - Rate limiting
  - CORS protection
  - Helmet security headers
  - Password hashing with bcrypt

- **Performance**
  - Database indexing
  - Compression middleware
  - Optimized queries
  - Pagination support

## 🛠️ Technology Stack

### Frontend
- **React 19.1.1** - UI library
- **Redux Toolkit** - State management
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **React Icons** - Icon library

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **Nodemailer** - Email service
- **Express Validator** - Input validation

### Security & Middleware
- **Helmet** - Security headers
- **CORS** - Cross-origin resource sharing
- **Express Rate Limit** - Rate limiting
- **Compression** - Response compression
- **Morgan** - HTTP request logger

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v16.0.0 or higher)
- **MongoDB** (v4.4 or higher)
- **npm** or **yarn**

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd event-management-platform
```

### 2. Install Frontend Dependencies
```bash
npm install
```

### 3. Install Backend Dependencies
```bash
cd server
npm install
```

### 4. Environment Configuration

#### Backend Environment
Copy the example environment file and configure it:
```bash
cd server
cp .env.example .env
```

Edit the `.env` file with your configuration:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/eventmanagement
JWT_SECRET=your_jwt_secret_key_here_make_it_long_and_secure
JWT_EXPIRE=30d
CLIENT_URL=http://localhost:3000
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_EMAIL=your_email@gmail.com
SMTP_PASSWORD=your_app_password
FROM_NAME=Event Management Platform
FROM_EMAIL=noreply@eventmanagement.com
```

#### Frontend Environment
Create a `.env` file in the root directory:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 5. Database Setup

Make sure MongoDB is running on your system. The application will automatically create the database and collections on first run.

### 6. Start the Application

#### Development Mode

Start the backend server:
```bash
cd server
npm run dev
```

Start the frontend development server:
```bash
# In the root directory
npm start
```

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

#### Production Mode

Build the frontend:
```bash
npm run build
```

Start the backend in production:
```bash
cd server
npm start
```

## 👥 User Roles & Permissions

### Admin
- Full access to all features
- User management
- System-wide reports
- All event management capabilities

### Employee
- Create and manage events
- Generate reports for their events
- View all events
- Limited user management

### Client
- View public events
- Register for events
- View their registered events
- Provide feedback on attended events

## 📱 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/forgot-password` - Request password reset
- `PUT /api/auth/reset-password/:token` - Reset password
- `PUT /api/auth/updatedetails` - Update user details
- `PUT /api/auth/updatepassword` - Update password
- `GET /api/auth/logout` - Logout user

### Event Endpoints
- `GET /api/events` - Get all events (with filtering)
- `GET /api/events/:id` - Get single event
- `POST /api/events` - Create event (Admin/Employee)
- `PUT /api/events/:id` - Update event (Admin/Employee/Owner)
- `DELETE /api/events/:id` - Delete event (Admin/Employee/Owner)
- `POST /api/events/:id/register` - Register for event
- `DELETE /api/events/:id/register` - Unregister from event
- `POST /api/events/:id/feedback` - Add event feedback

### Report Endpoints
- `POST /api/reports/events` - Generate events report
- `GET /api/reports/attendance/:eventId` - Get attendance report
- `POST /api/reports/revenue` - Generate revenue report
- `GET /api/reports/dashboard` - Get dashboard analytics
- `POST /api/reports/export` - Export report data

### User Management Endpoints (Admin only)
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get single user
- `POST /api/users` - Create user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user
- `GET /api/users/stats/overview` - Get user statistics

## 🎨 Theme System

The application includes a comprehensive theme system with:
- Light and dark themes
- Theme toggle with lightbulb icon
- Persistent theme preference
- CSS custom properties for easy customization
- Responsive design across all themes

## 🔒 Security Features

- **Authentication**: JWT-based with secure token handling
- **Authorization**: Role-based access control
- **Input Validation**: Comprehensive validation using express-validator
- **Rate Limiting**: Protection against brute force attacks
- **CORS**: Configured for secure cross-origin requests
- **Helmet**: Security headers for protection against common vulnerabilities
- **Password Security**: Bcrypt hashing with salt rounds
- **SQL Injection Protection**: MongoDB and Mongoose provide built-in protection

## 📊 Monitoring & Logging

- **Morgan**: HTTP request logging
- **Error Handling**: Centralized error handling middleware
- **Validation**: Input validation with detailed error messages
- **Health Check**: API health check endpoint

## 🚀 Deployment

### Environment Variables for Production

Ensure all production environment variables are set:
- Database connection strings
- JWT secrets
- Email service configuration
- CORS origins
- SSL certificates (if applicable)

### Recommended Production Setup

1. **Database**: MongoDB Atlas or self-hosted MongoDB
2. **Hosting**: 
   - Frontend: Netlify, Vercel, or AWS S3 + CloudFront
   - Backend: Heroku, AWS EC2, or DigitalOcean
3. **Email Service**: SendGrid, AWS SES, or similar
4. **Monitoring**: Sentry for error tracking
5. **SSL**: Let's Encrypt or CloudFlare

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**Louis Mwangi Muhoro**
- Email: [your-email@example.com]
- LinkedIn: [Your LinkedIn Profile]
- GitHub: [Your GitHub Profile]

## 🙏 Acknowledgments

- React team for the amazing framework
- Express.js community for the robust backend framework
- MongoDB team for the flexible database solution
- All open-source contributors who made this project possible

## 📞 Support

If you have any questions or need support, please:
1. Check the documentation
2. Search existing issues
3. Create a new issue with detailed information
4. Contact the development team

---

**©2025 Louis Mwangi Muhoro. All rights reserved.**