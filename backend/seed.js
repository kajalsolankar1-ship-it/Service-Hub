const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const Service = require('./models/Service');
const User = require('./models/User');


dotenv.config();

const services = [
  // PLUMBING
  {
    name: 'Emergency Pipe Repair',
    category: 'Plumbing',
    description: 'Fast 24/7 emergency pipe repair for leaks, bursts, and water damage. Certified plumbers with fully stocked vans ready to fix any pipe issue quickly and professionally.',
    price: 85,
    priceType: 'per hour',
    location: 'Downtown',
provider: 'AquaFix Pro',
    rating: 4.8,
    reviewCount: 312,
    tags: ['emergency', 'pipes', 'leak', 'burst'],
    experience: '12+ years',
  },
  {
    name: 'Bathroom Fixture Installation',
    category: 'Plumbing',
    description: 'Professional installation of sinks, toilets, showers, bathtubs, and faucets. We handle everything from removal of old fixtures to full installation and testing.',
    price: 120,
    priceType: 'per visit',
    location: 'Westside',
provider: 'AquaFix Pro',
    rating: 4.6,
    reviewCount: 189,
    tags: ['bathroom', 'installation', 'fixtures', 'toilet', 'sink'],
    experience: '8+ years',
  },
  {
    name: 'Drain Cleaning & Unclogging',
    category: 'Plumbing',
    description: 'Stubborn drains cleared fast using hydro-jetting and professional snake tools. Kitchen sinks, bathroom drains, and main sewer line cleaning available.',
    price: 75,
    priceType: 'per visit',
    location: 'Northside',
    provider: 'AquaFix Pro',
    rating: 4.7,
    reviewCount: 245,
    tags: ['drain', 'clog', 'unclog', 'sewer'],
    experience: '6+ years',
  },
  {
    name: 'Water Heater Repair & Replacement',
    category: 'Plumbing',
    description: 'Expert water heater diagnosis, repair, and full replacement service. We work with tank and tankless water heaters from all major brands.',
    price: 150,
    priceType: 'per visit',
    location: 'Eastside',
    provider: 'AquaFix Pro',
    rating: 4.9,
    reviewCount: 178,
    tags: ['water heater', 'hot water', 'replacement'],
    experience: '15+ years',
  },

  // ELECTRICAL
  {
    name: 'Full Home Electrical Inspection',
    category: 'Electrical',
    description: 'Comprehensive electrical safety inspection covering wiring, panel, outlets, and grounding. Includes detailed report with recommendations. Required for home sales and insurance.',
    price: 200,
    priceType: 'fixed',
    location: 'Downtown',
provider: 'AquaFix Pro',
    rating: 4.9,
    reviewCount: 421,
    tags: ['inspection', 'safety', 'wiring', 'panel'],
    experience: '20+ years',
  },
  {
    name: 'Ceiling Fan & Light Fixture Installation',
    category: 'Electrical',
    description: 'Professional installation of ceiling fans, chandeliers, pendant lights, and recessed lighting. All work done to code with permits where required.',
    price: 90,
    priceType: 'per visit',
    location: 'Midtown',
provider: 'AquaFix Pro',
    rating: 4.7,
    reviewCount: 356,
    tags: ['fan', 'light', 'installation', 'fixture'],
    experience: '10+ years',
  },
  {
    name: 'Electrical Panel Upgrade',
    category: 'Electrical',
    description: 'Upgrade your outdated electrical panel to handle modern power demands. We handle 100A to 400A upgrades with full permit and inspection service.',
    price: 1200,
    priceType: 'fixed',
    location: 'Suburbs',
provider: 'AquaFix Pro',
    rating: 4.8,
    reviewCount: 134,
    tags: ['panel', 'upgrade', 'breaker', 'ampere'],
    experience: '18+ years',
  },
  {
    name: 'EV Charger Installation',
    category: 'Electrical',
    description: 'Install Level 2 home EV charging stations for Tesla, Ford, GM, and other EVs. Includes dedicated circuit installation and smart charger setup.',
    price: 450,
    priceType: 'fixed',
    location: 'Tech District',
    provider: 'AquaFix Pro',
    rating: 4.9,
    reviewCount: 203,
    tags: ['EV', 'electric vehicle', 'charger', 'tesla'],
    experience: '7+ years',
  },

  // CLEANING
  {
    name: 'Deep Home Cleaning',
    category: 'Cleaning',
    description: 'Thorough top-to-bottom deep cleaning of your entire home. We scrub, sanitize, and polish every surface. Perfect for move-ins, move-outs, or seasonal cleaning.',
    price: 180,
    priceType: 'per visit',
    location: 'Citywide',
provider: 'AquaFix Pro',
    rating: 4.8,
    reviewCount: 589,
    tags: ['deep clean', 'move-out', 'sanitize', 'home'],
    experience: '5+ years',
  },
  {
    name: 'Regular Weekly House Cleaning',
    category: 'Cleaning',
    description: 'Reliable weekly cleaning service to keep your home fresh. Includes vacuuming, mopping, bathroom and kitchen cleaning, and surface wiping.',
    price: 95,
    priceType: 'per visit',
    location: 'Residential Areas',
provider: 'AquaFix Pro',
    rating: 4.6,
    reviewCount: 734,
    tags: ['weekly', 'regular', 'maintenance', 'housekeeping'],
    experience: '3+ years',
  },
  {
    name: 'Office & Commercial Cleaning',
    category: 'Cleaning',
    description: 'Professional office cleaning tailored to your schedule. Nightly or weekly service covering workstations, restrooms, kitchens, lobbies, and meeting rooms.',
    price: 55,
    priceType: 'per hour',
    location: 'Business District',
provider: 'AquaFix Pro',
    rating: 4.7,
    reviewCount: 267,
    tags: ['office', 'commercial', 'business', 'janitorial'],
    experience: '9+ years',
  },
  {
    name: 'Carpet & Upholstery Steam Cleaning',
    category: 'Cleaning',
    description: 'Industrial steam cleaning for carpets, rugs, sofas, and chairs. Removes deep stains, allergens, pet dander, and odors. Furniture back to use in 2–4 hours.',
    price: 130,
    priceType: 'per visit',
    location: 'Northside',
provider: 'AquaFix Pro',
    rating: 4.8,
    reviewCount: 312,
    tags: ['carpet', 'steam', 'upholstery', 'stain', 'pet'],
    experience: '11+ years',
  },

  // CARPENTRY
  {
    name: 'Custom Kitchen Cabinet Installation',
    category: 'Carpentry',
    description: 'Design and installation of custom kitchen cabinets. We work with wood, MDF, and plywood to create functional, beautiful storage solutions tailored to your kitchen.',
    price: 95,
    priceType: 'per hour',
    location: 'Downtown',
provider: 'AquaFix Pro',
    rating: 4.8,
    reviewCount: 156,
    tags: ['cabinet', 'kitchen', 'custom', 'woodwork'],
    experience: '15+ years',
  },
  {
    name: 'Deck & Patio Construction',
    category: 'Carpentry',
    description: 'Custom deck and patio builds using pressure-treated lumber, composite decking, or hardwood. Includes design consultation, material procurement, and construction.',
    price: 75,
    priceType: 'per hour',
    location: 'Suburbs',
provider: 'AquaFix Pro',
    rating: 4.7,
    reviewCount: 98,
    tags: ['deck', 'patio', 'outdoor', 'wood'],
    experience: '12+ years',
  },
  {
    name: 'Furniture Assembly & Repair',
    category: 'Carpentry',
    description: 'Expert assembly of IKEA and all flat-pack furniture. Also repairs broken furniture, fixes wobbly chairs, reattaches hinges, and refinishes worn surfaces.',
    price: 60,
    priceType: 'per hour',
    location: 'Citywide',
    provider: 'AquaFix Pro',
    rating: 4.5,
    reviewCount: 423,
    tags: ['furniture', 'assembly', 'IKEA', 'repair'],
    experience: '6+ years',
  },

  // PAINTING
  {
    name: 'Interior House Painting',
    category: 'Painting',
    description: 'Professional interior painting with premium paints. Includes prep work, patching holes, priming, and two coats of your chosen color. Clean, precise work guaranteed.',
    price: 45,
    priceType: 'per hour',
    location: 'Citywide',
    provider: 'AquaFix Pro',
    rating: 4.7,
    reviewCount: 389,
    tags: ['interior', 'walls', 'paint', 'color'],
    experience: '10+ years',
  },
  {
    name: 'Exterior House Painting',
    category: 'Painting',
    description: 'Complete exterior painting service including power washing, caulking, priming, and painting. Protects your home from weather while dramatically improving curb appeal.',
    price: 55,
    priceType: 'per hour',
    location: 'Suburbs',
    provider: 'AquaFix Pro',
    rating: 4.8,
    reviewCount: 201,
    tags: ['exterior', 'outside', 'curb appeal', 'weather'],
    experience: '14+ years',
  },

  // GARDENING
  {
    name: 'Lawn Mowing & Edging',
    category: 'Gardening',
    description: 'Regular lawn mowing, edging, trimming, and cleanup. We leave your lawn perfectly manicured every visit. Weekly, biweekly, or monthly service available.',
    price: 65,
    priceType: 'per visit',
    location: 'Residential Areas',
    provider: 'AquaFix Pro',
    rating: 4.6,
    reviewCount: 512,
    tags: ['lawn', 'mowing', 'grass', 'yard'],
    experience: '5+ years',
  },
  {
    name: 'Garden Design & Landscaping',
    category: 'Gardening',
    description: 'Transform your outdoor space with custom landscape design. We plant trees, shrubs, flowers, create garden beds, install irrigation, and build retaining walls.',
    price: 85,
    priceType: 'per hour',
    location: 'Suburbs',
    provider: 'AquaFix Pro',
    rating: 4.9,
    reviewCount: 143,
    tags: ['landscape', 'design', 'garden', 'plants'],
    experience: '17+ years',
  },
  {
    name: 'Tree Trimming & Removal',
    category: 'Gardening',
    description: 'Professional tree trimming, pruning, and complete tree removal. Fully insured and certified arborists ensure safety for your property and family.',
    price: 120,
    priceType: 'per hour',
    location: 'Citywide',
    provider: 'AquaFix Pro',
    rating: 4.8,
    reviewCount: 178,
    tags: ['tree', 'trimming', 'removal', 'arborist'],
    experience: '13+ years',
  },

  // HVAC
  {
    name: 'AC Installation & Setup',
    category: 'HVAC',
    description: 'Expert installation of split AC units, central air systems, and window units. Includes sizing consultation, refrigerant charging, and full system testing.',
    price: 250,
    priceType: 'per visit',
    location: 'Citywide',
    provider: 'AquaFix Pro',
    rating: 4.8,
    reviewCount: 298,
    tags: ['AC', 'air conditioning', 'cooling', 'installation'],
    experience: '16+ years',
  },
  {
    name: 'Furnace & Heating Repair',
    category: 'HVAC',
    description: 'Fast furnace repair, heat pump servicing, and heating system troubleshooting. Emergency same-day service available in cold months. All brands serviced.',
    price: 110,
    priceType: 'per hour',
    location: 'Northside',
    provider: 'AquaFix Pro',
    rating: 4.7,
    reviewCount: 167,
    tags: ['furnace', 'heat', 'heating', 'repair'],
    experience: '11+ years',
  },

  // PEST CONTROL
  {
    name: 'Comprehensive Pest Extermination',
    category: 'Pest Control',
    description: 'Complete pest control treatment for ants, cockroaches, spiders, silverfish, and general insects. Safe, eco-friendly treatments available for families and pets.',
    price: 150,
    priceType: 'per visit',
    location: 'Citywide',
provider: 'AquaFix Pro',
    rating: 4.7,
    reviewCount: 334,
    tags: ['pest', 'insects', 'cockroach', 'ants', 'extermination'],
    experience: '9+ years',
  },
  {
    name: 'Termite Inspection & Treatment',
    category: 'Pest Control',
    description: 'Thorough termite inspection using advanced detection tools, followed by targeted treatment plans. We offer baiting systems, liquid treatments, and fumigation.',
    price: 300,
    priceType: 'fixed',
    location: 'Suburbs',
    provider: 'AquaFix Pro',
    rating: 4.9,
    reviewCount: 189,
    tags: ['termite', 'inspection', 'fumigation', 'wood'],
    experience: '20+ years',
  },

  // MOVING
  {
    name: 'Local Moving Service',
    category: 'Moving',
    description: 'Full-service local moving including packing, loading, transport, and unpacking. Furniture disassembly and reassembly included. Careful handling of fragile items guaranteed.',
    price: 100,
    priceType: 'per hour',
    location: 'Citywide',
    provider: 'AquaFix Pro',
    rating: 4.6,
    reviewCount: 445,
    tags: ['moving', 'local', 'packing', 'transport'],
    experience: '8+ years',
  },
  {
    name: 'Packing & Unpacking Service',
    category: 'Moving',
    description: 'Professional packing service using quality materials to protect your belongings. We pack, label, and organize everything for a smooth move or unpacking assistance.',
    price: 65,
    priceType: 'per hour',
    location: 'Citywide',
    provider: 'AquaFix Pro',
    rating: 4.5,
    reviewCount: 223,
    tags: ['packing', 'unpacking', 'boxes', 'fragile'],
    experience: '4+ years',
  },

  // SECURITY
  {
    name: 'Home Security Camera Installation',
    category: 'Security',
    description: 'Professional installation of indoor/outdoor security cameras, doorbells, and NVR systems. Includes mobile app setup for remote monitoring from anywhere.',
    price: 200,
    priceType: 'per visit',
    location: 'Citywide',
    provider: 'AquaFix Pro',
    rating: 4.8,
    reviewCount: 267,
    tags: ['camera', 'CCTV', 'security', 'surveillance'],
    experience: '10+ years',
  },
  {
    name: 'Smart Lock & Alarm Installation',
    category: 'Security',
    description: 'Install smart locks, deadbolts, door sensors, and full home alarm systems. Integration with Alexa, Google Home, and HomeKit available.',
    price: 180,
    priceType: 'per visit',
    location: 'Downtown',
    provider: 'AquaFix Pro',
    rating: 4.9,
    reviewCount: 156,
    tags: ['smart lock', 'alarm', 'smart home', 'security'],
    experience: '7+ years',
  },

  // APPLIANCE REPAIR
  {
    name: 'Washing Machine & Dryer Repair',
    category: 'Appliance Repair',
    description: 'Expert repair of all washing machine and dryer brands including LG, Samsung, Whirlpool, Bosch. Same-day diagnostic, parts sourcing, and quick turnaround.',
    price: 90,
    priceType: 'per visit',
    location: 'Citywide',
    provider: 'AquaFix Pro',
    rating: 4.7,
    reviewCount: 389,
    tags: ['washer', 'dryer', 'laundry', 'repair'],
    experience: '12+ years',
  },
  {
    name: 'Refrigerator & Dishwasher Repair',
    category: 'Appliance Repair',
    description: 'Professional diagnosis and repair for refrigerators, freezers, and dishwashers. We stock common parts to complete most repairs in a single visit.',
    price: 95,
    priceType: 'per visit',
    location: 'Westside',
    provider: 'AquaFix Pro',
    rating: 4.6,
    reviewCount: 212,
    tags: ['fridge', 'refrigerator', 'dishwasher', 'repair'],
    experience: '9+ years',
  },

  // ROOFING
  {
    name: 'Roof Leak Repair',
    category: 'Roofing',
    description: 'Fast, reliable roof leak detection and repair. We fix missing shingles, damaged flashing, and skylight leaks to prevent water damage. Emergency services available.',
    price: 350,
    priceType: 'fixed',
    location: 'Suburbs',
    provider: 'AquaFix Pro',
    rating: 4.8,
    reviewCount: 134,
    tags: ['roof', 'leak', 'shingles', 'water damage'],
    experience: '18+ years',
  },
  {
    name: 'Full Roof Replacement',
    category: 'Roofing',
    description: 'Complete tear-off and re-roofing service. We offer asphalt shingles, metal roofing, and tile roofing with 25-year workmanship warranties and manufacturer guarantees.',
    price: 8000,
    priceType: 'fixed',
    location: 'Citywide',
    provider: 'AquaFix Pro',
    rating: 4.9,
    reviewCount: 87,
    tags: ['roof replacement', 'metal roof', 'shingles', 'warranty'],
    experience: '22+ years',
  },
];

const seedAdmin = {
  name: 'Admin User',
  email: 'admin@servicehub.com',
  password: 'admin123',
  role: 'admin',
};

const seedDatabase = async () => {
  try {
    const MONGO_URI =
      process.env.MONGO_URI || 'mongodb://localhost:27017/servicehub';

    // ✅ IMPROVED CONNECTION
    await mongoose.connect(MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Service.deleteMany({});
    await User.deleteMany({ email: seedAdmin.email });
    console.log('🗑️  Cleared existing data');

    // Seed services
    const createdServices = await Service.insertMany(services);
    console.log(`✅ Seeded ${createdServices.length} services`);

    // ✅ HASH PASSWORD (IMPORTANT FIX)
    const admin = await User.create(seedAdmin);

    console.log(`✅ Admin created: ${admin.email}`);

    console.log('\n🎉 Database seeded successfully!');
    console.log('📧 Admin login: admin@servicehub.com');
    console.log('🔑 Admin password: admin123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    process.exit(1);
  }
};

seedDatabase();