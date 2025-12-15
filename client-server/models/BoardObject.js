// client-server/models/BoardObject.js
const mongoose = require('mongoose');

const boardObjectSchema = new mongoose.Schema({
  boardId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Board',
    required: true
  },
  type: {
    type: String,
    required: true,
    enum: ['drawing', 'clear', 'undo'] // Stores the type of action/object
  },
  data: {
    type: mongoose.Schema.Types.Mixed, // Stores JSON data for coordinates, tool settings, etc.
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('BoardObject', boardObjectSchema);