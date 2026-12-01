const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { GENDERS, USER_TYPES } = require('../constants');

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    username: { type: String, unique: true, sparse: true, trim: true, lowercase: true },
    passwordHash: { type: String, required: true, select: false }, // never returned by default
    phoneNumber: { type: String, trim: true },
    dob: Date,
    gender: { type: String, enum: GENDERS },
    address: String,
    municipality: String,
    profilePicture: String,
    userType: { type: String, enum: USER_TYPES, default: 'Citizen' },
    isActive: { type: Boolean, default: true },
    dateJoined: { type: Date, default: Date.now },
    lastLogin: Date,
    passwordChangedAt: Date, // sessions issued before this are rejected
  },
  { timestamps: false, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

userSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

/** Hash and store a plain-text password */
userSchema.methods.setPassword = async function (plain) {
  this.passwordHash = await bcrypt.hash(plain, 12);
};

/** Compare plain-text to stored hash (requires passwordHash to be selected) */
userSchema.methods.checkPassword = function (plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

// Safety net: strip the hash from any JSON output
userSchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => { delete ret.passwordHash; delete ret.__v; return ret; },
});

module.exports = mongoose.model('User', userSchema);
