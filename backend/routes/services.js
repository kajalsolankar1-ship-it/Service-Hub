const express = require('express');
const router = express.Router();
const Service = require('../models/Service');
const { protect, adminOnly } = require('../middleware/auth');

// TEMP FIX — visit /api/services/fix-all once, then delete this route
router.get('/fix-all', async (req, res) => {
  try {
    const result = await Service.updateMany(
      { reviews: { $exists: false } },
      { $set: { reviews: [], bookingCount: 0 } }
    );
    res.json({ success: true, fixed: result.modifiedCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// @route GET /api/services
router.get('/', async (req, res) => {
  try {
    const { category, city, search, sort, page = 1, limit = 12, featured, minPrice, maxPrice } = req.query;
    const query = {};

    if (category && category !== 'All') query.category = category;
    if (city) query.city = new RegExp(city, 'i');
    if (featured === 'true') query.isFeatured = true;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { category: new RegExp(search, 'i') },
        { tags: new RegExp(search, 'i') },
      ];
    }

    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      rating: { rating: -1 },
      popular: { bookingCount: -1 },
    };

    const sortBy = sortOptions[sort] || { createdAt: -1 };
    const skip = (Number(page) - 1) * Number(limit);
    const total = await Service.countDocuments(query);
    const services = await Service.find(query).sort(sortBy).skip(skip).limit(Number(limit));

    res.json({
      success: true,
      data: services,
      pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)), limit: Number(limit) },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route GET /api/services/categories
router.get('/categories', async (req, res) => {
  try {
    const categories = await Service.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 }, icon: { $first: '$icon' } } },
      { $sort: { count: -1 } },
    ]);
    res.json({ success: true, data: categories });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route GET /api/services/featured
router.get('/featured', async (req, res) => {
  try {
    const services = await Service.find({ isFeatured: true }).sort({ rating: -1 }).limit(8);
    res.json({ success: true, data: services });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route GET /api/services/:id
router.get('/:id', async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });
    res.json({ success: true, data: service });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route POST /api/services  (Admin only)
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const service = await Service.create(req.body);
    res.status(201).json({ success: true, message: 'Service created', data: service });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// @route PUT /api/services/:id  (Admin only)
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const service = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });
    res.json({ success: true, message: 'Service updated', data: service });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// @route DELETE /api/services/:id  (Admin only)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const service = await Service.findByIdAndDelete(req.params.id);
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });
    res.json({ success: true, message: 'Service deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route POST /api/services/:id/review  (Protected)
router.post('/:id/review', protect, async (req, res) => {
  try {
    const { rating, comment } = req.body;

    // ✅ Use $push directly — same fix as bookings, avoids undefined array crash
    const updatedService = await Service.findByIdAndUpdate(
      req.params.id,
      {
        $push: { reviews: { user: req.user._id, name: req.user.name, rating: Number(rating), comment, date: new Date() } },
        $inc: { reviewCount: 1 },
      },
      { new: true }
    );

    if (!updatedService) return res.status(404).json({ success: false, message: 'Service not found' });

    // Recalculate rating
    const avg = updatedService.reviews.reduce((acc, r) => acc + r.rating, 0) / updatedService.reviews.length;
    updatedService.rating = Math.round(avg * 10) / 10;
    await updatedService.save();

    res.status(201).json({ success: true, message: 'Review added', data: updatedService });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// @route POST /api/services/:id/book  (Protected)
router.post('/:id/book', protect, async (req, res) => {
  try {
    const service = await Service.findByIdAndUpdate(
      req.params.id,
      { $inc: { bookingCount: 1 } },
      { new: true }
    );
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });
    res.json({ success: true, message: `Booking confirmed for ${service.name}!`, data: service });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;