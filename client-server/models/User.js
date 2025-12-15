// client-server/models/User.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a name'],
    trim: true,
    maxlength: [50, 'Name cannot be more than 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Please add an email'],
    unique: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email'
    ]
  },
  password: {
    type: String,
    required: [true, 'Please add a password'],
    minlength: 6,
    select: false  // This hides password by default
  },
  role: {
    type: String,
    enum: ['student', 'teacher', 'admin'], 
    default: 'student',
    set: (v) => v.toLowerCase() // Ensures role is always saved as lowercase
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  avatar: { type: String, default: '' }, // Stores the URL/Path of the image
  bio: { type: String, default: 'ClassBoard Member' },
  phone: { type: String, default: '' },

}, 
{
  timestamps: true
});

// Encrypt password using bcrypt
// FIX: Changed to async function without the 'next' argument to avoid TypeError
userSchema.pre('save', async function() { 
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified('password')) {
    return;
  }
  
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function(enteredPassword) {
  try {
    if (!this.password) {
      throw new Error("Password field not selected for comparison.");
    }
    return await bcrypt.compare(enteredPassword, this.password);
  } catch (error) {
    console.error('Password comparison error:', error);
    throw new Error('Error comparing passwords'); 
  }
};

module.exports = mongoose.model('User', userSchema);