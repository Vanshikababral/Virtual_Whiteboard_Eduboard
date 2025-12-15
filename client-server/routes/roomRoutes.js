// // // client-server/routes/roomRoutes.js
// // const express = require('express');
// // const {
// //   createRoom,
// //   joinRoom,
// //   getRoom,
// //   leaveRoom,
// //   getUserRooms
// // } = require('../controllers/roomController'); // Importing from the CJS controller
// // const { protect } = require('../middleware/authMiddleware');

// // const router = express.Router();

// // // All routes require authentication
// // router.use(protect);

// // router.post('/', createRoom);
// // router.get('/my-rooms', getUserRooms);
// // router.post('/join/:code', joinRoom);
// // router.get('/:code', getRoom);
// // router.post('/leave/:code', leaveRoom);

// // module.exports = router; 

// const express = require('express');
// const {
//   createRoom,
//   joinRoom,
//   getRoom,
//   leaveRoom,
//   getUserRooms,
//   deleteRoom // Import new controller
// } = require('../controllers/roomController'); 
// const { protect } = require('../middleware/authMiddleware');

// const router = express.Router();

// router.use(protect);

// router.post('/', createRoom);
// router.get('/my-rooms', getUserRooms);
// router.post('/join/:code', joinRoom);
// router.get('/:code', getRoom);
// router.post('/leave/:code', leaveRoom);

// // New Delete Route
// router.delete('/:id', deleteRoom);

// module.exports = router;

const express = require('express');
const router = express.Router();
const Room = require('../models/Room');
const { protect } = require('../middleware/authMiddleware');
const crypto = require('crypto');

// @desc    Create a new room
// @route   POST /api/rooms
router.post('/', protect, async (req, res) => {
  try {
    const { name } = req.body;
    
    // Generate unique 6-char code
    let code;
    let roomExists = true;
    while(roomExists) {
       code = crypto.randomBytes(3).toString('hex').toUpperCase();
       roomExists = await Room.findOne({ code });
    }

    const room = await Room.create({
      name,
      code,
      createdBy: req.user.id
    });

    res.status(201).json({ success: true, data: room });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server Error' });
  }
});

// @desc    Join a room by code
// @route   POST /api/rooms/join/:code
router.post('/join/:code', protect, async (req, res) => {
  try {
    const { code } = req.params;
    const room = await Room.findOne({ code: code.toUpperCase() });

    if (!room) {
      return res.status(404).json({ success: false, error: 'Invalid Room Code' });
    }

    // Don't add if user is the creator
    if (room.createdBy.toString() === req.user.id) {
       return res.json({ success: true, data: room });
    }

    // Add to students array if not already present
    if (!room.students.includes(req.user.id)) {
        room.students.push(req.user.id);
        await room.save();
    }

    res.json({ success: true, data: room });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
});

// @desc    Get all rooms for current user (Created OR Joined)
// @route   GET /api/rooms/my-rooms
router.get('/my-rooms', protect, async (req, res) => {
  try {
    const rooms = await Room.find({
      $or: [
        { createdBy: req.user.id }, // Rooms I teach
        { students: req.user.id }   // Rooms I joined
      ]
    }).sort({ createdAt: -1 });

    res.json({ success: true, data: rooms });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server Error' });
  }
});

// @desc    Delete room
// @route   DELETE /api/rooms/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) return res.status(404).json({ success: false, error: 'Room not found' });

    // Check ownership
    if (room.createdBy.toString() !== req.user.id) {
      return res.status(401).json({ success: false, error: 'Not authorized' });
    }

    await room.deleteOne();
    res.json({ success: true, data: {} });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server Error' });
  }
});

module.exports = router;