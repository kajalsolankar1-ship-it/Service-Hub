require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();
connectDB();

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV === 'development') {
  app.use((req, _res, next) => { console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`); next(); });
}

// ✅ TEMP FIX — delete after running once
app.get('/fix-now', async (req, res) => {
  try {
    const Service = require('./models/Service');
    const User = require('./models/User');
    const s = await Service.updateMany({ reviews: { $exists: false } }, { $set: { reviews: [], bookingCount: 0 } });
    const u = await User.updateMany({ bookings: { $exists: false } }, { $set: { bookings: [] } });
    res.json({ servicesFixed: s.modifiedCount, usersFixed: u.modifiedCount });
  } catch(err) {
    res.status(500).json({ error: err.message });
  }
});

app.use('/api/auth',     require('./routes/auth'));
app.use('/api/services', require('./routes/services'));
app.use('/api/users',    require('./routes/users'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/admin',    require('./routes/admin'));

app.get('/api/health', (_req, res) => res.json({ status: 'OK', service: 'ServiceHub API', timestamp: new Date().toISOString() }));
app.use((_req, res) => res.status(404).json({ success: false, message: 'Route not found' }));
app.use((err, _req, res, _next) => { console.error(err.stack); res.status(500).json({ success: false, message: 'Internal Server Error' }); });

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => { console.log(`\n🚀 ServiceHub API → http://localhost:${PORT}\n`); });