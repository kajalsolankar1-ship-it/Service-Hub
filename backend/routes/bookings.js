const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Service = require('../models/Service');
const { protect, adminOnly } = require('../middleware/auth');

// @route POST /api/bookings  — Create a booking
router.post('/', protect, async (req, res) => {
  try {
    const { serviceId, date, notes } = req.body;

    const service = await Service.findById(serviceId);
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });

    const booking = {
      service: serviceId,
      serviceName: service.name,
      date: date || new Date(),
      notes: notes || '',
      status: 'confirmed',
      totalPrice: service.price,
    };

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $push: { bookings: booking } },
      { new: true, upsert: false }
    );

    if (!updatedUser) return res.status(404).json({ success: false, message: 'User not found' });

    const savedBooking = updatedUser.bookings[updatedUser.bookings.length - 1];

    await Service.findByIdAndUpdate(serviceId, { $inc: { bookingCount: 1 } });

    res.status(201).json({
      success: true,
      message: `Booking confirmed for "${service.name}"!`,
      data: savedBooking,
    });
  } catch (err) {
    console.error('Booking error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route GET /api/bookings/my  — Get current user's bookings
router.get('/my', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('bookings.service');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const bookings = Array.isArray(user.bookings) ? [...user.bookings].reverse() : [];
    res.json({ success: true, data: bookings });
  } catch (err) {
    console.error('Fetch bookings error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route PUT /api/bookings/:bookingId/cancel  — Cancel a booking
router.put('/:bookingId/cancel', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    if (!Array.isArray(user.bookings) || user.bookings.length === 0) {
      return res.status(404).json({ success: false, message: 'No bookings found' });
    }

    const booking = user.bookings.id(req.params.bookingId);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    booking.status = 'cancelled';
    await user.save();
    res.json({ success: true, message: 'Booking cancelled', data: booking });
  } catch (err) {
    console.error('Cancel booking error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route GET /api/bookings/all  — Admin: all bookings
router.get('/all', protect, adminOnly, async (req, res) => {
  try {
    const users = await User.find({ 'bookings.0': { $exists: true } })
      .select('name email bookings')
      .populate('bookings.service', 'name category price');

    const allBookings = users.flatMap(u =>
      Array.isArray(u.bookings)
        ? u.bookings.map(b => ({ ...b.toObject(), userName: u.name, userEmail: u.email }))
        : []
    );

    allBookings.sort((a, b) => new Date(b.date) - new Date(a.date));
    res.json({ success: true, data: allBookings, total: allBookings.length });
  } catch (err) {
    console.error('Admin bookings error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;