// client-server/models/BoardSession.js
const mongoose = require('mongoose');

const boardSessionSchema = new mongoose.Schema({
  boardId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Board',
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true // A user can only be active in one session/board at a time
  },
  userName: {
    type: String,
    required: true
  },
  cursorPosition: {
    type: mongoose.Schema.Types.Mixed,
    default: {} // Stores {x, y}
  },
  lastSeen: {
    type: Date,
    default: Date.now
  }
});

// Set TTL (Time-To-Live) index to automatically clean up old sessions (equivalent to PG cleanup cron job)
boardSessionSchema.index({ lastSeen: 1 }, { expireAfterSeconds: 300 }); // 5 minutes

module.exports = mongoose.model('BoardSession', boardSessionSchema);