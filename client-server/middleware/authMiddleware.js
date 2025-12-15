// client-server/middleware/authMiddleware.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  try {
    let token;
    // Get token from cookies first, then from Authorization header
    if (req.cookies.token) {
      token = req.cookies.token;
    } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized to access this route. No token provided.'
      });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      if (!user) {
        return res.status(401).json({ success: false, error: 'User not found' });
      }
      req.user = user;
      next();
    } catch (error) {
      return res.status(401).json({ success: false, error: 'Not authorized. Invalid token.' });
    }
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(500).json({ success: false, error: 'Server error in authentication' });
  }
};

// FIX: Robust Socket.IO authentication middleware
const socketAuth = (socket, next) => {
  // Helper to parse cookie string manually
  const getCookie = (name) => {
    const cookieString = socket.request.headers.cookie;
    if (!cookieString) return null;
    const match = cookieString.match(new RegExp('(^| )' + name + '=([^;]+)'));
    return match ? match[2] : null;
  };

  try {
    // 1. Try to get token from handshake auth (if sent from client)
    let token = socket.handshake.auth?.token;

    // 2. If not found, try to extract from cookie header
    if (!token) {
      token = getCookie('token');
    }
    
    if (!token) {
      return next(new Error('Authentication error: No token provided'));
    }

    jwt.verify(token, process.env.JWT_SECRET, async (err, decoded) => {
      if (err) {
        return next(new Error('Authentication error: Invalid token'));
      }
      
      const user = await User.findById(decoded.id).select('-password');
      if (!user) {
        return next(new Error('Authentication error: User not found'));
      }
      
      // Attach user info to socket instance for handlers to use
      socket.userId = user._id;
      socket.userName = user.name;
      socket.userEmail = user.email;
      
      next();
    });
    
  } catch (error) {
    next(new Error('Authentication error'));
  }
};

module.exports = { protect, socketAuth };