const express = require('express');
const router = express.Router();
const Service = require('../models/Service');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

// All admin routes require auth + admin role
router.use(protect, adminOnly);

// @route GET /api/admin/stats
router.get('/stats', async (req, res) => {
  try {
    const totalServices = await Service.countDocuments();
    const totalUsers = await User.countDocuments({ role: 'user' });
    const featuredServices = await Service.countDocuments({ isFeatured: true });
    const verifiedServices = await Service.countDocuments({ isVerified: true });
    const totalBookings = await Service.aggregate([
      { $group: { _id: null, total: { $sum: '$bookingCount' } } }
    ]);
    const categoryBreakdown = await Service.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    const topServices = await Service.find()
      .sort({ bookingCount: -1 })
      .limit(5)
      .select('name category bookingCount rating price icon');

    res.json({
      success: true,
      data: {
        totalServices,
        totalUsers,
        featuredServices,
        verifiedServices,
        totalBookings: totalBookings[0]?.total || 0,
        categoryBreakdown,
        topServices,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route GET /api/admin/services
router.get('/services', async (req, res) => {
  try {
    const { page = 1, limit = 20, search, category } = req.query;
    const query = {};
    if (search) query.$or = [{ name: new RegExp(search, 'i') }, { provider: new RegExp(search, 'i') }];
    if (category) query.category = category;
    const total = await Service.countDocuments(query);
    const services = await Service.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    res.json({ success: true, data: services, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route GET /api/admin/users
router.get('/users', async (req, res) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    res.json({ success: true, data: users, total: users.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route PUT /api/admin/services/:id/toggle-featured
router.put('/services/:id/toggle-featured', async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });
    service.isFeatured = !service.isFeatured;
    await service.save();
    res.json({ success: true, message: `Service ${service.isFeatured ? 'featured' : 'unfeatured'}`, data: service });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route PUT /api/admin/services/:id/toggle-verified
router.put('/services/:id/toggle-verified', async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });
    service.isVerified = !service.isVerified;
    await service.save();
    res.json({ success: true, data: service });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route DELETE /api/admin/users/:id
router.delete('/users/:id', async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString())
      return res.status(400).json({ success: false, message: 'Cannot delete yourself' });
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;