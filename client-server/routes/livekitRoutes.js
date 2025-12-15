// client-server/routes/livekitRoutes.js
const express = require('express');
const { createToken, getRoomInfo } = require('../controllers/livekitController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Generate LiveKit token for room access
router.post('/token', protect, createToken);

// Get room information
// FIX: Ensure getRoomInfo is correctly imported and used as middleware handler
router.get('/room/:roomName', protect, getRoomInfo);

// Validate token (optional)
router.post('/validate-token', protect, (req, res) => {
  const { token } = req.body;
  
  // Basic validation - in production, use JWT verification
  if (token && token.length > 10) {
    res.json({ 
      success: true, 
      valid: true,
      message: 'Token appears valid'
    });
  } else {
    res.status(400).json({ 
      success: false,
      error: 'Invalid token format'
    });
  }
});

module.exports = router;