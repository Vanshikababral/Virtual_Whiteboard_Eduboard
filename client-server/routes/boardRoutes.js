// client-server/routes/boardRoutes.js
const express = require('express');
const Board = require('../models/Board'); 
const Room = require('../models/Room');   
const BoardObject = require('../models/BoardObject'); 
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Middleware to protect all board routes
router.use(protect);

// @desc    Get board data by Room Code (and creates one if it doesn't exist)
// @route   GET /api/boards/:code
// @access  Private
router.get('/:code', async (req, res) => {
  try {
    const roomCode = req.params.code.toUpperCase();

    // 1. Find the Room to get the Mongoose ID
    const room = await Room.findOne({ code: roomCode });
    if (!room) {
      return res.status(404).json({ success: false, error: 'Room not found' });
    }

    // 2. Find the Board associated with the Room ID
    let board = await Board.findOne({ roomId: room._id });
    
    if (!board) {
      // If board doesn't exist (e.g., created before board schema existed), create it.
      board = await Board.create({
        title: `Board for Room ${roomCode}`,
        createdBy: req.user._id, // Assign the current user as the creator/initiator
        roomId: room._id
      });
    }

    // 3. Return the board's MongoDB ID
    res.json({
      success: true,
      data: {
        boardId: board._id, // This is the ID the frontend needs for sockets
        title: board.title,
        backgroundColor: board.background_color,
      }
    });

  } catch (error) {
    console.error('❌ Get Board Error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch board data due to a server error.' });
  }
});

module.exports = router;