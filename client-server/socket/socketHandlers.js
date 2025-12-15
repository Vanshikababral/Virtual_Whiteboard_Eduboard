// // client-server/socket/socketHandlers.js
// const BoardObject = require('../models/BoardObject'); 
// const BoardSession = require('../models/BoardSession'); 
// const mongoose = require('mongoose');

// // Helper to get active users
// const getActiveUsers = async (boardId) => {
//     try {
//         return await BoardSession.find({ 
//             boardId: boardId,
//             // Active in the last 30 seconds
//             lastSeen: { $gt: new Date(Date.now() - 30000) } 
//         }, 'userId userName cursorPosition');
//     } catch (err) {
//         console.error("Error fetching active users:", err);
//         return [];
//     }
// };

// function setupSocketHandlers(io) {
//     io.on('connection', (socket) => {
//         // User info attached by authMiddleware (socketAuth)
//         const userId = socket.userId;
//         const userName = socket.userName;
        
//         console.log(`🟢 User connected: ${socket.id} (${userName || 'Guest'})`);

//         // ==========================================
//         // 1. BOARD LOGIC (Drawing, Cursors, State)
//         // ==========================================

//         socket.on('join-board', async (data) => {
//             try {
//                 const { boardId } = data;
                
//                 if (!boardId || !mongoose.Types.ObjectId.isValid(boardId)) {
//                     return console.error('Invalid boardId received:', boardId);
//                 }

//                 // A. Join socket room
//                 const roomName = boardId.toString();
//                 socket.join(roomName);
//                 socket.boardId = roomName; // Store room ID on socket instance

//                 // B. Save Session to DB (Track who is online)
//                 if (userId) {
//                     await BoardSession.findOneAndUpdate(
//                         { userId: userId },
//                         { boardId: roomName, userName, lastSeen: Date.now() },
//                         { upsert: true, new: true }
//                     );
//                 }

//                 // C. Load existing board history (Persistent Whiteboard)
//                 const objects = await BoardObject.find({ boardId: roomName }).sort('createdAt');
//                 socket.emit('load-objects', objects);
                
//                 // D. Notify others about new user
//                 const activeUsers = await getActiveUsers(roomName);
//                 io.to(roomName).emit('active-users', activeUsers);
                
//                 // E. Confirm join to client
//                 socket.emit('board-joined', { boardId: roomName });
//                 console.log(`User ${userName} joined board ${roomName}`);

//             } catch (error) {
//                 console.error('Error in join-board:', error);
//             }
//         });

//         socket.on('drawing', async (data) => {
//             const { boardId } = socket; 
//             if (!boardId) return;

//             // Broadcast immediately to others (Real-time speed)
//             socket.to(boardId).emit('drawing', data); 

//             // Save to DB (Persistence)
//             // We only save if it's a "finished" stroke or distinct object to avoid DB flooding
//             if (userId) {
//                 try {
//                     await BoardObject.create({
//                         boardId,
//                         type: data.type,
//                         data: data.drawingData,
//                         userId
//                     });
//                 } catch (error) {
//                     console.error('Error saving drawing:', error);
//                 }
//             }
//         });

//         socket.on('cursor-move', async (data) => {
//             const { boardId } = socket;
//             if (!boardId || !userId) return;
            
//             // Update DB (Used for "Who is online" list)
//             // Note: In high-scale apps, you might use Redis here instead of Mongo
//             await BoardSession.findOneAndUpdate(
//                 { boardId, userId },
//                 { cursorPosition: data.position, lastSeen: Date.now() }
//             ).catch(err => console.error(err));
            
//             // Broadcast to others so they see the nametag moving
//             socket.to(boardId).emit('cursor-move', {
//                 userId,
//                 userName,
//                 position: data.position,
//                 timestamp: Date.now()
//             });
//         });
        
//         // ==========================================
//         // 2. CHAT LOGIC
//         // ==========================================

//         socket.on('chat-message', (data) => {
//             const boardId = socket.boardId;
//             if (!boardId) return;
            
//             // Construct message object
//             const chatData = {
//                 id: Date.now().toString(),
//                 userId: userId,
//                 userName: userName,
//                 message: data.text,
//                 timestamp: new Date().toISOString()
//             };
            
//             // Send to everyone in the room (including sender)
//             io.to(boardId).emit('chat-message', chatData);
//         });

//         // ==========================================
//         // 3. CLEANUP LOGIC
//         // ==========================================

//         socket.on('disconnect', async () => {
//             console.log('🔴 User disconnected:', socket.id);
            
//             if (userId && socket.boardId) {
//                 // Remove session from DB
//                 await BoardSession.deleteOne({ userId: userId }).catch(err => console.error(err));

//                 // Notify room that user left
//                 io.to(socket.boardId).emit('user-left', { userId: userId });
                
//                 // Update active users list for everyone else
//                 const activeUsers = await getActiveUsers(socket.boardId);
//                 io.to(socket.boardId).emit('active-users', activeUsers);
//             }
//         });
//     });
// }

// module.exports = { setupSocketHandlers };




const BoardObject = require('../models/BoardObject'); 
const BoardSession = require('../models/BoardSession'); 
const mongoose = require('mongoose');

const getActiveUsers = async (boardId) => {
    try {
        return await BoardSession.find({ 
            boardId: boardId,
            lastSeen: { $gt: new Date(Date.now() - 30000) } 
        }, 'userId userName cursorPosition');
    } catch (err) {
        console.error("Error fetching active users:", err);
        return [];
    }
};

function setupSocketHandlers(io) {
    io.on('connection', (socket) => {
        const userId = socket.userId;
        const userName = socket.userName;
        
        console.log(`🟢 User connected: ${socket.id} (${userName || 'Guest'})`);

        socket.on('join-board', async (data) => {
            try {
                const { boardId } = data;
                if (!boardId || !mongoose.Types.ObjectId.isValid(boardId)) {
                    return console.error('Invalid boardId received:', boardId);
                }

                const roomName = boardId.toString();
                socket.join(roomName);
                socket.boardId = roomName; 

                if (userId) {
                    await BoardSession.findOneAndUpdate(
                        { userId: userId },
                        { boardId: roomName, userName, lastSeen: Date.now() },
                        { upsert: true, new: true }
                    );
                }

                const objects = await BoardObject.find({ boardId: roomName }).sort('createdAt');
                socket.emit('load-objects', objects);
                
                const activeUsers = await getActiveUsers(roomName);
                io.to(roomName).emit('active-users', activeUsers);
                
                socket.emit('board-joined', { boardId: roomName });

            } catch (error) {
                console.error('Error in join-board:', error);
            }
        });

        // --- NEW: PERMISSION HANDLER ---
        socket.on('toggle-permission', (isAllowed) => {
            // Uses the boardId attached to the socket session
            const boardId = socket.boardId; 
            if (!boardId) return;

            console.log(`🔒 Permission changed for Board ${boardId}: ${isAllowed ? 'Unlocked' : 'Locked'}`);
            // Broadcast to everyone in the room (including sender is fine, but usually used for students)
            socket.to(boardId).emit('room-permission-change', isAllowed);
        });
        // -------------------------------

        socket.on('drawing', async (data) => {
            const { boardId } = socket; 
            if (!boardId) return;
            socket.to(boardId).emit('drawing', data); 

            if (userId) {
                try {
                    await BoardObject.create({
                        boardId,
                        type: data.type,
                        data: data.drawingData || data, // Ensure you save the full data object
                        userId
                    });
                } catch (error) {
                    console.error('Error saving drawing:', error);
                }
            }
        });

        socket.on('cursor-move', async (data) => {
            const { boardId } = socket;
            if (!boardId || !userId) return;
            
            await BoardSession.findOneAndUpdate(
                { boardId, userId },
                { cursorPosition: data.position, lastSeen: Date.now() }
            ).catch(err => console.error(err));
            
            socket.to(boardId).emit('cursor-move', {
                userId,
                userName,
                position: data.position,
                timestamp: Date.now()
            });
        });
        
        socket.on('chat-message', (data) => {
            const boardId = socket.boardId;
            if (!boardId) return;
            const chatData = {
                id: Date.now().toString(),
                userId: userId,
                userName: userName,
                message: data.text,
                timestamp: new Date().toISOString()
            };
            io.to(boardId).emit('chat-message', chatData);
        });

        socket.on('disconnect', async () => {
            if (userId && socket.boardId) {
                await BoardSession.deleteOne({ userId: userId }).catch(err => console.error(err));
                io.to(socket.boardId).emit('user-left', { userId: userId });
                const activeUsers = await getActiveUsers(socket.boardId);
                io.to(socket.boardId).emit('active-users', activeUsers);
            }
        });
    });
}

module.exports = { setupSocketHandlers };