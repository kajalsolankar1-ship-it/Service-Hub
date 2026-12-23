const mongoose = require('mongoose');

// ✅ Review sub-schema
const reviewSchema = new mongoose.Schema(
  {
    user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    name:    { type: String, required: true },
    rating:  { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: '' },
    date:    { type: Date, default: Date.now },
  },
  { _id: true }
);

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Service name is required'],
      trim: true,
      maxlength: 100,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: [
        'Plumbing','Electrical','Cleaning','Carpentry',
        'Painting','Gardening','HVAC','Pest Control',
        'Moving','Security','Appliance Repair','Roofing',
      ],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: 500,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: 0,
    },
    priceUnit: {                          // ✅ renamed from priceType to match your frontend
      type: String,
      enum: ['per hour', 'per visit', 'per day', 'fixed'],
      default: 'per hour',
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    // ✅ renamed from providerName to match your frontend (service.provider)
    provider: {
      type: String,
      required: [true, 'Provider name is required'],
      trim: true,
    },
    providerExperience: { type: String, default: '1+ years' },
    providerPhone:      { type: String, default: '' },
    providerEmail:      { type: String, default: '' },

    rating:       { type: Number, default: 4.0, min: 0, max: 5 },
    reviewCount:  { type: Number, default: 0 },
    bookingCount: { type: Number, default: 0 },

    // ✅ reviews array — this was completely missing
    reviews: {
      type: [reviewSchema],
      default: [],
    },

    icon:         { type: String, default: '🔧' },
    image:        { type: String, default: '' },
    tags:         [{ type: String }],

    available:    { type: Boolean, default: true },
    availability: { type: String, default: 'Mon–Sat, 9AM–6PM' },
    responseTime: { type: String, default: 'Within 1 hour' },

    isVerified:   { type: Boolean, default: false },
    isFeatured:   { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Service', serviceSchema);