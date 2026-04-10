const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/footprintLogger')
  .then(() => console.log('MongoDB Connected successfully!'))
  .catch(err => console.log('MongoDB Connection Error:', err));

// Route: Get insights and totals (Insight Engine)
app.get('/api/insights/:userId', async (req, res) => {
  try {
    const Activity = require('./models/Activity');
    const logs = await Activity.find({ userId: req.params.userId });
    const totals = logs.reduce((acc, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + curr.co2Value;
      return acc;
    }, {});
    res.json({ logs, totals });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Route: Save a new activity log
app.post('/api/logs', async (req, res) => {
  try {
    const Activity = require('./models/Activity');
    const newActivity = new Activity(req.body);
    await newActivity.save();
    res.status(201).json(newActivity);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));