// client-server/controllers/livekitController.js
const { AccessToken } = require('livekit-server-sdk');

// Get keys from environment
const LIVEKIT_API_KEY = process.env.LIVEKIT_API_KEY;
const LIVEKIT_API_SECRET = process.env.LIVEKIT_API_SECRET;
const LIVEKIT_URL = process.env.LIVEKIT_URL || 'ws://localhost:7880';

exports.createToken = async (req, res) => { // <--- 1. ADD 'async' HERE
  try {
    if (!LIVEKIT_API_KEY || !LIVEKIT_API_SECRET) {
      return res.status(500).json({ 
        success: false, 
        error: 'LiveKit server not configured.' 
      });
    }

    const { roomName, participantName, identity } = req.body;
    
    if (!roomName || !participantName) {
      return res.status(400).json({ 
        success: false, 
        error: 'Room name and participant name are required' 
      });
    }

    const userIdentity = identity || participantName;
    const userName = (req.user && req.user.name) ? req.user.name : participantName;
    
    // Create Access Token
    const at = new AccessToken(
      LIVEKIT_API_KEY,
      LIVEKIT_API_SECRET,
      {
        identity: userIdentity,
        name: userName,
        ttl: 2 * 60 * 60, // 2 hours
      }
    );

    // Grant permissions
    at.addGrant({
      roomJoin: true,
      room: roomName,
      canPublish: true, 
      canSubscribe: true,
      canPublishData: true,
    });

    // 2. ADD 'await' HERE
    // In new LiveKit versions, toJwt() returns a Promise.
    const token = await at.toJwt(); 
    
    res.json({ 
      success: true, 
      token, // This is now a guaranteed String
      serverUrl: LIVEKIT_URL,
      identity: userIdentity,
      roomName 
    });
    
  } catch (error) {
    console.error('❌ LiveKit Token Error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to generate LiveKit token'
    });
  }
};

exports.getRoomInfo = async (req, res) => {
  res.json({ success: true, message: "Room info endpoint" });
};





/** 
// client-server/controllers/livekitController.js
const { AccessToken } = require('livekit-server-sdk');

// Get keys from environment
const LIVEKIT_API_KEY = process.env.LIVEKIT_API_KEY;
const LIVEKIT_API_SECRET = process.env.LIVEKIT_API_SECRET;
const LIVEKIT_URL = process.env.LIVEKIT_URL || 'ws://localhost:7880';

exports.createToken = (req, res) => {
  try {
    if (!LIVEKIT_API_KEY || !LIVEKIT_API_SECRET) {
      return res.status(500).json({ 
        success: false,
        error: 'LiveKit server not configured. Please set LIVEKIT_API_KEY and LIVEKIT_API_SECRET in environment variables.' 
      });
    }

    const { roomName, participantName, identity } = req.body;
    
    if (!roomName || !participantName) {
      return res.status(400).json({ 
        success: false,
        error: 'Room name and participant name are required' 
      });
    }

    const userIdentity = identity || participantName;
    
    const at = new AccessToken(
      LIVEKIT_API_KEY,
      LIVEKIT_API_SECRET,
      {
        identity: userIdentity,
        name: req.user.name || participantName,
        ttl: 2 * 60 * 60, // 2 hours
      }
    );

    // FIX: Using minimal grant (canPublish: true) to avoid the crashing canPublishSources array
    at.addGrant({
      roomJoin: true,
      room: roomName,
      canPublish: true, 
      canSubscribe: true,
      canPublishData: true,
      hidden: false,
      recorder: false,
    });

    const token = at.toJwt();
    
    console.log(`🎟️ Token generated for ${userIdentity} in room ${roomName}`);
    
    res.json({ 
      success: true,
      token, // This is the JWT string
      serverUrl: LIVEKIT_URL,
      identity: userIdentity,
      roomName 
    });
    
  } catch (error) {
    console.error('❌ LiveKit Token Error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to generate LiveKit token',
      message: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get room information
exports.getRoomInfo = async (req, res) => {
  try {
    const { roomName } = req.params;
    
    res.json({
      success: true,
      room: {
        name: roomName,
        numParticipants: 0, 
        createdAt: new Date().toISOString(),
        metadata: {}
      }
    });
    
  } catch (error) {
    console.error('❌ Room Info Error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to get room information'
    });
  }
}; */