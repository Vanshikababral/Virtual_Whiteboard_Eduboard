// client-server/models/Board.js
const mongoose = require('mongoose');

const boardSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    default: 'Untitled Board'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // CRUCIAL LINK: Stores the Mongoose ID of the Room associated with this board
  roomId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Room',
    required: true,
    unique: true 
  },
  background_color: {
    type: String,
    default: '#ffffff'
  },
  is_public: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Board', boardSchema);