require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Connected to MongoDB Atlas!'))
  .catch(err => console.error('❌ Atlas Connection Error:', err));

// 1. Main NEUPay Campus Database Schema
const CampusSchema = new mongoose.Schema({
  systemId: { type: String, default: 'NEUPAY_MAIN' },
  data: { type: mongoose.Schema.Types.Mixed, default: {} }
});

const CampusDB = mongoose.model('CampusDB', CampusSchema);

// 2. Login Audit Log Schema
const LoginSchema = new mongoose.Schema({
  loginType: String,
  identifier: String,
  timestamp: { type: Date, default: Date.now }
});

const LoginLog = mongoose.model('LoginLog', LoginSchema);

// GET /api/db
app.get('/api/db', async (req, res) => {
  try {
    let record = await CampusDB.findOne({ systemId: 'NEUPAY_MAIN' });
    if (!record) {
      record = await CampusDB.create({
        systemId: 'NEUPAY_MAIN',
        data: {
          activeCardUid: 'CARD_88A12B',
          students: {
            'CARD_88A12B': {
              name: 'John Doe',
              studentId: '2026-10492',
              cardUid: 'CARD_88A12B',
              program: 'College of Informatics - BSIT',
              pin: '1234',
              balance: 1450.00,
              dailyLimit: 1000,
              vault1: 0,
              vault2: 0,
              isLocked: false
            }
          },
          transactions: []
        }
      });
    }
    res.json(record.data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/db
app.post('/api/db', async (req, res) => {
  try {
    const updated = await CampusDB.findOneAndUpdate(
      { systemId: 'NEUPAY_MAIN' },
      { data: req.body },
      { new: true, upsert: true }
    );
    res.json(updated.data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/login
app.post('/api/login', async (req, res) => {
  try {
    const { loginType, identifier } = req.body;
    if (!identifier || !identifier.trim()) {
      return res.status(400).json({ error: 'Please enter a valid Visitor RFID pass number.' });
    }
    const entry = await LoginLog.create({
      loginType,
      identifier: identifier.trim().toUpperCase()
    });
    res.json({ success: true, entry });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(process.env.PORT || 5000, () => {
  console.log('🚀 NEUPay API running on http://localhost:5000');
});
