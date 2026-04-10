const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  userId: { type: String, required: true }, 
  category: { type: String, enum: ['food', 'transport', 'energy'], required: true },
  activityName: { type: String, required: true },
  co2Value: { type: Number, required: true },
  date: { type: Date, default: Date.now }
});
