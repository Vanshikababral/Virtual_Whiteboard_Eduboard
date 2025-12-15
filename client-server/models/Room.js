// // client-server/models/Room.js
// const mongoose = require('mongoose');

// const roomSchema = new mongoose.Schema({
//   code: {
//     type: String,
//     unique: true,
//     uppercase: true,
//     trim: true,
//     maxlength: [10, 'Room code cannot be more than 10 characters']
//   },
//   name: {
//     type: String,
//     required: [true, 'Please add a room name'],
//     trim: true,
//     maxlength: [50, 'Name cannot be more than 50 characters']
//   },
//   description: {
//     type: String,
//     maxlength: [500, 'Description cannot be more than 500 characters']
//   },
//   createdBy: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: 'User',
//     required: true
//   },
//   participants: [{
//     userId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: 'User'
//     },
//     role: {
//       type: String,
//       enum: ['host', 'participant'],
//       default: 'participant'
//     },
//     joinedAt: {
//       type: Date,
//       default: Date.now
//     },
//     leftAt: {
//       type: Date
//     }
//   }],
//   settings: {
//     allowChat: {
//       type: Boolean,
//       default: true
//     },
//     allowScreenShare: {
//       type: Boolean,
//       default: true
//     },
//     isPrivate: {
//       type: Boolean,
//       default: false
//     }
//   },
//   isActive: {
//     type: Boolean,
//     default: true
//   },
//   // REMOVED: whiteboardData (It is now handled by Board/BoardObject models)
// }, {
//   timestamps: true
// });

// // Helper function to generate unique room code
// async function generateUniqueCode(RoomModel) {
//   const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
//   let code;
//   let isUnique = false;
  
//   while (!isUnique) {
//     code = '';
//     for (let i = 0; i < 6; i++) {
//       code += characters.charAt(Math.floor(Math.random() * characters.length));
//     }
    
//     // Check if code exists
//     const existingRoom = await RoomModel.findOne({ code }); 
//     if (!existingRoom) {
//       isUnique = true;
//     }
//   }
//   return code;
// }

// roomSchema.pre('save', async function() {
//   if (!this.code) {
//     this.code = await generateUniqueCode(mongoose.models.Room);
//   }
// });

// module.exports = mongoose.model('Room', roomSchema);


const mongoose = require('mongoose');

const RoomSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true,
    trim: true
  },
  code: { 
    type: String, 
    required: true, 
    unique: true,
    uppercase: true
  },
  createdBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  // Tracks students who joined via code
  students: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  }],
  createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

module.exports = mongoose.model('Room', RoomSchema);



