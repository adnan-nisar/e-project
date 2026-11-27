const express = require('express');
const http = require('http');
const path = require('path');
const dotenv = require('dotenv');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const morgan = require('morgan');
const { Server } = require('socket.io');

// Load environment variables
dotenv.config();

// Database Connection
const connectDB = require('./config/db');

// Socket Handler
const { setupSocketIO } = require('./socket/socketHandler');

// Rate Limiter
const { apiLimiter } = require('./middleware/rateLimiter');

// Error Handling Middleware
const { errorHandler, notFound } = require('./middleware/errorHandler');

// Route Handlers
const authRoutes = require('./routes/authRoutes');
const expoRoutes = require('./routes/expoRoutes');
const boothRoutes = require('./routes/boothRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const registrationRoutes = require('./routes/registrationRoutes');
const sessionRoutes = require('./routes/sessionRoutes');
const exhibitorRoutes = require('./routes/exhibitorRoutes');
const messageRoutes = require('./routes/messageRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const userRoutes = require('./routes/userRoutes');
const privacyRoutes = require('./routes/privacyRoutes');
const trafficRoutes = require('./routes/trafficRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const mongoose = require('mongoose');

const app = express();
const server = http.createServer(app);

// Initialize Socket.IO with CORS
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true
  }
});

// Setup Socket.IO Event Listeners and Notification Hook
setupSocketIO(io);

// Connect to MongoDB
if (process.env.NODE_ENV !== 'test') {
  connectDB();
}

// Security HTTP Headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
  })
);

// Morgan HTTP request logging (disabled in test)
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// CORS Configuration
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:5173',
  'http://localhost:3000',
  'http://127.0.0.1:5173'
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, Postman)
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(null, true); // Permissive in development
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept']
  })
);

// Body Parsers & Cookie Parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Static Uploads Serving
const uploadPath = path.resolve(process.env.UPLOAD_PATH || './uploads');
app.use('/uploads', express.static(uploadPath));

// Apply API Rate Limiting to all /api/v1 endpoints
app.use('/api/v1', apiLimiter);

// Health Check Function
const healthHandler = (req, res) => {
  const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    database: dbStatus,
    memoryUsage: process.memoryUsage(),
    environment: process.env.NODE_ENV || 'development'
  });
};

app.get('/health', healthHandler);
app.get('/api/v1/health', healthHandler);

// Mount Routes at /api/v1
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/expos', expoRoutes);
app.use('/api/v1/booths', boothRoutes);
app.use('/api/v1/applications', applicationRoutes);
app.use('/api/v1/registrations', registrationRoutes);
app.use('/api/v1/sessions', sessionRoutes);
app.use('/api/v1/exhibitors', exhibitorRoutes);
app.use('/api/v1/messages', messageRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/analytics', analyticsRoutes);
app.use('/api/v1/feedback', feedbackRoutes);
app.use('/api/v1/appointments', appointmentRoutes);
app.use('/api/v1/uploads', uploadRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/privacy', privacyRoutes);
app.use('/api/v1/traffic', trafficRoutes);
app.use('/api/v1', dashboardRoutes);

// Catch 404 and Forward to Error Handler
app.use(notFound);

// Global Error Handler
app.use(errorHandler);

// Start Server (only when not in test mode)
const PORT = process.env.PORT || 5000;
if (process.env.NODE_ENV !== 'test') {
  server.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(`🚀 EventSphere API Server listening on port ${PORT}`);
    console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🌐 Base URL: http://localhost:${PORT}/api/v1`);
    console.log(`=======================================================`);
  });
}

// Graceful Shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received. Closing HTTP server...');
  server.close(() => {
    console.log('HTTP server closed.');
  });
});

module.exports = { app, server };
