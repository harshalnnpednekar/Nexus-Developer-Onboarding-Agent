require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const app = express();
const PORT = process.env.PORT || 3001;
const { connectDB } = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

// Base Middlewares
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' })); // Restrict origins for security
app.use(express.json());

// Global Rate Limiter for DoS protection
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per `window` (here, per 15 minutes)
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  message: { message: "Too many requests from this IP, please try again after 15 minutes" }
});
app.use('/api', globalLimiter); // Apply only to API routes

// Initialize Database Models
require('./models/Session');
require('./models/User');

// Initialize Database
connectDB();

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date(),
    service: 'NexusOnboard Agent API'
  });
});

// Import routers
const agentRoutes = require('./routes/agentRoutes');
const checklistRoutes = require('./routes/checklistRoutes');
const hrRoutes = require('./routes/hrRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const integrationRoutes = require('./routes/integrationRoutes');

// Mount routers
app.use('/api/analytics', analyticsRoutes);
app.use('/api/hr', hrRoutes);
app.use('/api/agent', agentRoutes);
app.use('/api/checklist', checklistRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/integrations', integrationRoutes);

console.log('✅ All routes mounted successfully.');

// Global error handling middleware (Must be at the very bottom)
app.use(errorHandler);

// Start the server
app.listen(PORT, () => {
  console.log(`🚀 NexusOnboard backend running on port ${PORT}`);
});
