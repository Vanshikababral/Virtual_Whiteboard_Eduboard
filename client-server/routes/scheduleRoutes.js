const express = require('express');
const router = express.Router();
const Schedule = require('../models/Schedule');
const Room = require('../models/Room');
const { protect } = require('../middleware/authMiddleware');

// @desc    Schedule a new class session
// @route   POST /api/schedule
router.post('/', protect, async (req, res) => {
  try {
    const { roomId, topic, date, time } = req.body;

    // Combine Date and Time into one ISO string
    const startDateTime = new Date(`${date}T${time}`);

    const schedule = await Schedule.create({
      room: roomId,
      teacher: req.user.id,
      topic,
      startTime: startDateTime
    });

    // Populate room details for the frontend response
    await schedule.populate('room', 'name code');

    res.status(201).json({ success: true, data: schedule });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Failed to schedule class' });
  }
});

// @desc    Get upcoming classes for the user
// @route   GET /api/schedule/upcoming
router.get('/upcoming', protect, async (req, res) => {
  try {
    // 1. Find all rooms where the user is a teacher OR a student
    // Note: This assumes your Room model has a 'createdBy' field. 
    // If you have a 'students' array in Room, we check that too.
    
    // Simple logic: Get Schedules where user is teacher OR (later) we can add student logic
    // For MVP: We will fetch schedules for rooms the user created.
    
    // Ideally, we need to find all Room IDs the user belongs to first.
    // Let's fetch all schedules, then filter (or use a $in query if we had the list of rooms).
    
    // Better approach: Find schedules where the room is in the user's "my-rooms" list.
    // For now, let's just return all schedules for the logged in teacher, 
    // OR if student, we need to find schedules for rooms they joined.
    
    let schedules;

    if (req.user.role === 'teacher') {
        schedules = await Schedule.find({ teacher: req.user.id })
          .populate('room', 'name code')
          .where('startTime').gte(new Date()) // Only future classes
          .sort({ startTime: 1 }) // Closest first
          .limit(5);
    } else {
        // For Students: We need to find schedules for rooms they have joined.
        // Assuming you have an API that knows which rooms a student is in.
        // This is a complex query without a "Membership" model.
        // WORKAROUND: Find all schedules, populate room, filter if user is in room (if you store students in Room model).
        
        // Simpler for MVP: Just show ALL schedules for now (or fix Room model to track students).
        // Let's assume Room has 'students' array:
        const userRooms = await Room.find({ students: req.user.id }).select('_id');
        const roomIds = userRooms.map(r => r._id);
        
        schedules = await Schedule.find({ room: { $in: roomIds } })
          .populate('room', 'name code')
          .where('startTime').gte(new Date())
          .sort({ startTime: 1 })
          .limit(5);
    }

    res.json({ success: true, data: schedules });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Server Error' });
  }
});

module.exports = router;