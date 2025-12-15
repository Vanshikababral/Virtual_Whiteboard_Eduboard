// client-server/server.js 
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cookieParser = require('cookie-parser');
const http = require('http'); 
const { Server } = require('socket.io'); 


// Load environment variables
dotenv.config();

// Middleware
const { socketAuth } = require('./middleware/authMiddleware'); 
const { setupSocketHandlers } = require('./socket/socketHandlers'); 

console.log('🚀 Starting Virtual Classroom Server...');

const app = express();
const server = http.createServer(app); 

// Middleware Setup
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());
app.use('/uploads', express.static('uploads'));
// MongoDB Connection
console.log('🔗 Connecting to MongoDB...');
mongoose.connect(process.env.MONGODB_URI || process.env.MONGO_URI)
.then(() => {
  console.log('✅ MongoDB Connected');
  console.log(`📊 Database: ${mongoose.connection.name}`);
})
.catch(err => {
  console.error('❌ MongoDB Error:', err.message);
  process.exit(1); 
});

// --- SOCKET.IO INTEGRATION ---
const io = new Server(server, { 
  cors: { origin: 'http://localhost:5173', credentials: true }
});

// Apply Authentication & Handlers
io.use(socketAuth); 
setupSocketHandlers(io); 

// --- ROUTE IMPORTS ---
const authRoutes = require('./routes/authRoutes');
const roomRoutes = require('./routes/roomRoutes');
const livekitRoutes = require('./routes/livekitRoutes');
const boardRoutes = require('./routes/boardRoutes'); 
const scheduleRoutes = require('./routes/scheduleRoutes');// <--- NEW: Import Board Routes

// --- ROUTE REGISTRATION ---
app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/livekit', livekitRoutes);
app.use('/api/boards', boardRoutes);
app.use('/api/schedule', scheduleRoutes); // <--- NEW: Register Board Routes

// Health check
app.get('/health', (req, res) => {
  const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  res.status(200).json({ 
    success: true, 
    status: 'OK', 
    mongodb: dbStatus,
    timestamp: new Date().toISOString() 
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('🚨 Server Error:', err);
  res.status(500).json({ 
    success: false,
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`\n` + '='.repeat(50));
  console.log(`🚀 Server running on port ${PORT}`);
  console.log('='.repeat(50));
});