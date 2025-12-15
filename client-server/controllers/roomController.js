// // client-server/controllers/roomController.js
// const Room = require('../models/Room');
// const User = require('../models/User');
// const Board = require('../models/Board'); 

// // Create a new room
// const createRoom = async (req, res) => {
//     try {
//         // SECURITY CHECK - Only allow users with role 'teacher'
//         if (req.user.role !== 'teacher') {
//             return res.status(403).json({ 
//                 success: false,
//                 error: 'Only teachers can create rooms' 
//             });
//         }
        
//         const { name, description, settings } = req.body;
        
//         if (!name || name.trim() === '') {
//             return res.status(400).json({ 
//                 success: false,
//                 error: 'Room name required' 
//             });
//         }

//         const room = await Room.create({
//             name,
//             description,
//             createdBy: req.user._id,
//             settings: {
//                 ...settings,
//                 allowChat: settings?.allowChat !== false,
//                 allowScreenShare: settings?.allowScreenShare !== false,
//             },
//             participants: [{
//                 userId: req.user._id,
//                 role: 'host',
//                 joinedAt: new Date()
//             }]
//         });

//         // CRITICAL FIX: Create the associated Board object immediately
//         await Board.create({
//             title: `Board for Room ${room.code}`,
//             createdBy: req.user._id,
//             roomId: room._id // Link the Board to the Room's Mongoose ID
//         });
        
//         await User.findByIdAndUpdate(req.user._id, {
//             currentRoom: room.code
//         });
        
//         res.status(201).json({
//             success: true,
//             data: room,
//             message: 'Room created successfully'
//         });
        
//     } catch (error) {
//         console.error('Create room error:', error);
        
//         if (error.code === 11000) {
//             return res.status(400).json({
//                 success: false,
//                 error: 'Room with this code already exists'
//             });
//         }
        
//         res.status(500).json({
//             success: false,
//             error: 'Failed to create room. Server encountered an unexpected error.'
//         });
//     }
// };

// // Join a room
// const joinRoom = async (req, res) => {
//     try {
//         const { code } = req.params;
        
//         const room = await Room.findOne({ code, isActive: true });
        
//         if (!room) {
//             return res.status(404).json({
//                 success: false,
//                 error: 'Room not found or inactive'
//             });
//         }
        
//         // Check if user is already in the room
//         const existingParticipant = room.participants.find(
//             p => p.userId.toString() === req.user._id.toString() && !p.leftAt
//         );
        
//         if (!existingParticipant) {
//             // Add user to participants
//             room.participants.push({
//                 userId: req.user._id,
//                 role: 'participant',
//                 joinedAt: new Date()
//             });
            
//             await room.save();
//         }
        
//         // Update user's current room
//         await User.findByIdAndUpdate(req.user._id, {
//             currentRoom: room.code,
//             lastActiveAt: new Date()
//         });
        
//         res.json({
//             success: true,
//             data: room,
//             message: 'Joined room successfully'
//         });
        
//     } catch (error) {
//         console.error('Join room error:', error);
//         res.status(500).json({
//             success: false,
//             error: 'Failed to join room'
//         });
//     }
// };

// // Get room details
// const getRoom = async (req, res) => {
//     try {
//         const { code } = req.params;
        
//         const room = await Room.findOne({ code })
//             .populate('createdBy', 'name email')
//             .populate('participants.userId', 'name email role profileImage');
        
//         if (!room) {
//             return res.status(404).json({
//                 success: false,
//                 error: 'Room not found'
//             });
//         }
        
//         // Filter active participants
//         const activeParticipants = room.participants.filter(p => !p.leftAt);
        
//         res.json({
//             success: true,
//             data: {
//                 ...room.toObject(),
//                 participants: activeParticipants,
//                 participantCount: activeParticipants.length
//             }
//         });
        
//     } catch (error) {
//         console.error('Get room error:', error);
//         res.status(500).json({
//             success: false,
//             error: 'Failed to get room details'
//         });
//     }
// };

// // Leave room
// const leaveRoom = async (req, res) => {
//     try {
//         const { code } = req.params;
        
//         const room = await Room.findOne({ code });
        
//         if (!room) {
//             return res.status(404).json({
//                 success: false,
//                 error: 'Room not found'
//             });
//         }
        
//         // Mark participant as left
//         const participantIndex = room.participants.findIndex(
//             p => p.userId.toString() === req.user._id.toString() && !p.leftAt
//         );
        
//         if (participantIndex !== -1) {
//             room.participants[participantIndex].leftAt = new Date();
//             await room.save();
//         }
        
//         // Update user's current room
//         await User.findByIdAndUpdate(req.user._id, {
//             currentRoom: null,
//             lastActiveAt: new Date()
//         });
        
//         res.json({
//             success: true,
//             message: 'Left room successfully'
//         });
        
//     } catch (error) {
//         console.error('Leave room error:', error);
//         res.status(500).json({
//             success: false,
//             error: 'Failed to leave room'
//         });
//     }
// };

// // Get user's rooms
// const getUserRooms = async (req, res) => {
//     try {
//         const rooms = await Room.find({
//             $or: [
//                 { createdBy: req.user._id },
//                 { 'participants.userId': req.user._id }
//             ],
//             isActive: true
//         })
//         .select('code name description createdAt participants')
//         .sort('-createdAt');
        
//         res.json({
//             success: true,
//             count: rooms.length,
//             data: rooms
//         });
        
//     } catch (error) {
//         console.error('Get user rooms error:', error);
//         res.status(500).json({
//             success: false,
//             error: 'Failed to get rooms'
//         });
//     }
// };

// module.exports = {
//     createRoom,
//     joinRoom,
//     getRoom,
//     leaveRoom,
//     getUserRooms
// };


const Room = require('../models/Room');
const User = require('../models/User');
const Board = require('../models/Board'); 
const BoardObject = require('../models/BoardObject');
const BoardSession = require('../models/BoardSession');

// Create a new room
const createRoom = async (req, res) => {
    try {
        if (req.user.role !== 'teacher') {
            return res.status(403).json({ success: false, error: 'Only teachers can create rooms' });
        }
        
        const { name, description, settings } = req.body;
        
        if (!name || name.trim() === '') {
            return res.status(400).json({ success: false, error: 'Room name required' });
        }

        const room = await Room.create({
            name,
            description,
            createdBy: req.user._id,
            settings: {
                ...settings,
                allowChat: settings?.allowChat !== false,
                allowScreenShare: settings?.allowScreenShare !== false,
            },
            participants: [{
                userId: req.user._id,
                role: 'host',
                joinedAt: new Date()
            }]
        });

        // Create the associated Board object immediately
        await Board.create({
            title: `Board for Room ${room.code}`,
            createdBy: req.user._id,
            roomId: room._id 
        });
        
        await User.findByIdAndUpdate(req.user._id, { currentRoom: room.code });
        
        res.status(201).json({ success: true, data: room, message: 'Room created successfully' });
        
    } catch (error) {
        console.error('Create room error:', error);
        if (error.code === 11000) {
            return res.status(400).json({ success: false, error: 'Room with this code already exists' });
        }
        res.status(500).json({ success: false, error: 'Failed to create room.' });
    }
};

// Join a room
const joinRoom = async (req, res) => {
    try {
        const { code } = req.params;
        const room = await Room.findOne({ code, isActive: true });
        
        if (!room) return res.status(404).json({ success: false, error: 'Room not found or inactive' });
        
        const existingParticipant = room.participants.find(
            p => p.userId.toString() === req.user._id.toString() && !p.leftAt
        );
        
        if (!existingParticipant) {
            room.participants.push({
                userId: req.user._id,
                role: 'participant',
                joinedAt: new Date()
            });
            await room.save();
        }
        
        await User.findByIdAndUpdate(req.user._id, {
            currentRoom: room.code,
            lastActiveAt: new Date()
        });
        
        res.json({ success: true, data: room, message: 'Joined room successfully' });
        
    } catch (error) {
        console.error('Join room error:', error);
        res.status(500).json({ success: false, error: 'Failed to join room' });
    }
};

// Get room details
const getRoom = async (req, res) => {
    try {
        const { code } = req.params;
        const room = await Room.findOne({ code })
            .populate('createdBy', 'name email')
            .populate('participants.userId', 'name email role profileImage');
        
        if (!room) return res.status(404).json({ success: false, error: 'Room not found' });
        
        const activeParticipants = room.participants.filter(p => !p.leftAt);
        
        res.json({
            success: true,
            data: {
                ...room.toObject(),
                participants: activeParticipants,
                participantCount: activeParticipants.length
            }
        });
        
    } catch (error) {
        console.error('Get room error:', error);
        res.status(500).json({ success: false, error: 'Failed to get room details' });
    }
};

// Leave room
const leaveRoom = async (req, res) => {
    try {
        const { code } = req.params;
        const room = await Room.findOne({ code });
        
        if (!room) return res.status(404).json({ success: false, error: 'Room not found' });
        
        const participantIndex = room.participants.findIndex(
            p => p.userId.toString() === req.user._id.toString() && !p.leftAt
        );
        
        if (participantIndex !== -1) {
            room.participants[participantIndex].leftAt = new Date();
            await room.save();
        }
        
        await User.findByIdAndUpdate(req.user._id, { currentRoom: null, lastActiveAt: new Date() });
        
        res.json({ success: true, message: 'Left room successfully' });
        
    } catch (error) {
        console.error('Leave room error:', error);
        res.status(500).json({ success: false, error: 'Failed to leave room' });
    }
};

// Get user's rooms
const getUserRooms = async (req, res) => {
    try {
        const rooms = await Room.find({
            $or: [
                { createdBy: req.user._id },
                { 'participants.userId': req.user._id }
            ],
            isActive: true
        })
        // UPDATED: Added 'createdBy' so frontend can identify owner
        .select('code name description createdAt participants createdBy') 
        .sort('-createdAt');
        
        res.json({ success: true, count: rooms.length, data: rooms });
        
    } catch (error) {
        console.error('Get user rooms error:', error);
        res.status(500).json({ success: false, error: 'Failed to get rooms' });
    }
};

// --- NEW FUNCTION: DELETE ROOM ---
const deleteRoom = async (req, res) => {
    try {
        const { id } = req.params; // Expecting Room's _id

        const room = await Room.findById(id);
        if (!room) return res.status(404).json({ success: false, error: 'Room not found' });

        // Authorization Check
        if (room.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, error: 'Not authorized to delete this room' });
        }

        // Cleanup Board Data
        const board = await Board.findOne({ roomId: room._id });
        if (board) {
            await BoardObject.deleteMany({ boardId: board._id });
            await BoardSession.deleteMany({ boardId: board._id });
            await Board.deleteOne({ _id: board._id });
        }

        // Delete Room
        await Room.deleteOne({ _id: room._id });

        res.json({ success: true, message: 'Room and associated board deleted successfully' });

    } catch (error) {
        console.error('Delete room error:', error);
        res.status(500).json({ success: false, error: 'Failed to delete room' });
    }
};

module.exports = {
    createRoom,
    joinRoom,
    getRoom,
    leaveRoom,
    getUserRooms,
    deleteRoom 
};