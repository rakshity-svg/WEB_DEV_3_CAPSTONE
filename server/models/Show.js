const mongoose = require('mongoose');

const showSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      required: true,
      enum: ['movie', 'concert', 'comedy', 'sports'],
      lowercase: true,
      index: true
    },
    venue: {
      type: String,
      required: true,
      trim: true
    },
    city: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true
    },
    showTime: {
      type: Date,
      required: true,
      index: true
    },
    totalSeats: {
      type: Number,
      required: true,
      min: 1
    },
    availableSeats: {
      type: Number,
      required: true,
      min: 0
    },
    bookedSeatNumbers: {
      type: [String],
      default: []
    },
    ticketPrice: {
      type: Number,
      required: true,
      min: 0
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    status: {
      type: String,
      enum: ['upcoming', 'cancelled', 'completed'],
      default: 'upcoming',
      index: true
    },
    posterUrl: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Show', showSchema);
