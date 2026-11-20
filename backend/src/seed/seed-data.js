/**
 * 🇪🇬 ECHO Egypt - Database Seed Script
 * Populates MongoDB with rich, authentic Egyptian travel experiences,
 * traveler profiles, visual chronicles (memories), and expedition itineraries.
 */
const mongoose = require("mongoose");
const path = require("path");
const bcrypt = require("bcrypt");
require("dotenv").config({ path: path.resolve(__dirname, "../../.env") });

const User = require("../models/user.model");
const Experience = require("../models/experience.model");
const Memory = require("../models/memory.model");
const Trip = require("../models/trip.model");
const Category = require("../models/category.model");

const DEFAULT_CATEGORIES = [
  { name: "Historical", type: "category", description: "Ancient monuments, pharaonic temples, and UNESCO heritage sites" },
  { name: "Cultural", type: "category", description: "Living traditions, artisanal crafts, and historic quarters" },
  { name: "Coast & Marine", type: "category", description: "Red Sea reefs, Mediterranean shores, and marine sanctuaries" },
  { name: "Adventure", type: "category", description: "Desert safaris, mountain treks, and canyon expeditions" },
  { name: "Nature", type: "category", description: "Oases, protected national parks, and stargazing valleys" },
  { name: "Relaxation", type: "category", description: "Eco-lodges, therapeutic salt springs, and slow-travel retreats" },
  { name: "Food", type: "category", description: "Authentic culinary heritage, local markets, and spices" },
  { name: "Entertainment", type: "category", description: "Musical evenings, festive dhow cruises, and folklore" },
];

const DEFAULT_MOODS = [
  { name: "Sunset", type: "mood", description: "Golden-hour perspectives over ancient horizons" },
  { name: "Beach", type: "mood", description: "Idyllic coastlines and tranquil waters" },
  { name: "Photography", type: "mood", description: "Dramatic lighting, architectural grandeur, and cinematic angles" },
  { name: "History", type: "mood", description: "Echoes of millennia past and sacred stories" },
  { name: "Adventure", type: "mood", description: "Thrilling trails, wadis, and wilderness paths" },
  { name: "Nature", type: "mood", description: "Silent deserts, lush palm groves, and biodiversity" },
  { name: "Relaxation", type: "mood", description: "Unhurried tempos, peaceful retreats, and wellness" },
  { name: "Food", type: "mood", description: "Rich flavors, spice markets, and warm hospitality" },
  { name: "Slow Travel", type: "mood", description: "Deep connection with native communities and unhurried days" },
  { name: "Golden Hour", type: "mood", description: "Enchanting warm light at dawn and dusk" },
  { name: "Quiet Corners", type: "mood", description: "Secluded sanctuaries far from standard tourist buses" },
];

const EXPERIENCES_DATA = [
  {
    name: "Alexandria Sunset Escape & Belle Époque Heritage",
    description: "Experience the timeless melancholic romance of Alexandria when the Mediterranean turns molten amber. Wander along the corniche as vintage trams rattle in the distance; savor cardamom sea-salt coffee at a 90-year-old café, and watch the sun dip behind the Citadel of Qaitbay from secluded seawall vantages.",
    images: [
      "https://images.unsplash.com/photo-1568322445389-f64ac2515020?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1200&q=80"
    ],
    price: 2450,
    duration: 2,
    location: "Alexandria, Mediterranean Coast",
    category: "Coast & Marine",
    moods: ["Sunset", "Photography", "Relaxation", "Quiet Corners", "Golden Hour"],
    rating: 4.9,
    reviewsCount: 38,
    isActive: true,
  },
  {
    name: "Siwa Oasis Eco-Lodge & Therapeutic Salt Springs",
    description: "Discover the ethereal stillness of Siwa Oasis. Float weightlessly in hyper-saline turquoise salt pools carved into the desert crust, sleep in traditional mud-brick kershef eco-lodges beneath date palms, and watch evening stars ignite above the Great Sand Sea dunes.",
    images: [
      "https://images.unsplash.com/photo-1544986581-efac024faf62?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80"
    ],
    price: 3800,
    duration: 3,
    location: "Siwa Oasis, Western Desert",
    category: "Nature",
    moods: ["Nature", "Relaxation", "Slow Travel", "Quiet Corners", "Photography"],
    rating: 5.0,
    reviewsCount: 42,
    isActive: true,
  },
  {
    name: "Dahab Bohemian Coastal Sanctuary & Blue Hole",
    description: "An unhurried sanctuary on the Gulf of Aqaba. Wake to Mount Sinai shadows reflecting across the calm sea, freedive along vibrant fringing coral walls at the Blue Hole and Ras Abu Galum, and spend candlelit evenings in Bedouin seaside lounges listening to the rhythm of the waves.",
    images: [
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80"
    ],
    price: 1950,
    duration: 4,
    location: "Dahab, South Sinai",
    category: "Coast & Marine",
    moods: ["Beach", "Relaxation", "Adventure", "Sunset", "Slow Travel"],
    rating: 4.85,
    reviewsCount: 64,
    isActive: true,
  },
  {
    name: "Al-Darb Al-Ahmar Historic Craftsman & Mamluk Route",
    description: "Step through the 10th-century gates of Bab Zuweila into the beating artisanal heart of Islamic Cairo. Trace centuries of living craftsmanship through copper beaters, marquetry wood inlayers, and tentmakers (Khayamiya), culminating in private twilight rooftop tea overlooking minaret silhouettes.",
    images: [
      "https://images.unsplash.com/photo-1572252009286-268acec5ca0a?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1503177119275-0aa32b3a9368?auto=format&fit=crop&w=1200&q=80"
    ],
    price: 1250,
    duration: 1,
    location: "Old Cairo, Cairo",
    category: "Cultural",
    moods: ["History", "Photography", "Food", "Slow Travel", "Golden Hour"],
    rating: 4.92,
    reviewsCount: 51,
    isActive: true,
  },
  {
    name: "Theban Tombs & Mudbrick Artisans of Qurna",
    description: "Avoid standard tour bus schedules with private twilight access to the noble artisan tombs on the West Bank of Luxor. Walk along dust-blown mudbrick trails in Qurna with a native resident chronicler, listening to oral histories of village excavators as the sunset casts gold over the Valley of the Kings.",
    images: [
      "https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80"
    ],
    price: 3200,
    duration: 2,
    location: "Luxor, Upper Egypt",
    category: "Historical",
    moods: ["History", "Photography", "Golden Hour", "Slow Travel", "Quiet Corners"],
    rating: 4.95,
    reviewsCount: 29,
    isActive: true,
  },
  {
    name: "Elephantine Island Silent Felucca Sail & Nubian Songs",
    description: "A pure wind-driven journey around Elephantine Island aboard a traditional wooden felucca. As northern breezes push the lateen sail between granite boulders and river reeds, your Nubian skipper brews fresh desert mint tea and shares ancient river folklore away from motorboat hums.",
    images: [
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&w=1200&q=80"
    ],
    price: 1400,
    duration: 1,
    location: "Aswan, Nile Valley",
    category: "Coast & Marine",
    moods: ["Slow Travel", "Sunset", "Relaxation", "Nature", "Golden Hour"],
    rating: 4.97,
    reviewsCount: 47,
    isActive: true,
  },
  {
    name: "Marsa Abu Dabbab Seagrass & Dugong Drift",
    description: "A tranquil marine drift in the protected bays of Marsa Alam. Snorkel unhurried over sprawling seagrass meadows inhabited by resident green sea turtles and rare dugongs (sea cows), surrounded by untouched reef gardens in crystal-clear Red Sea water.",
    images: [
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80"
    ],
    price: 2100,
    duration: 1,
    location: "Marsa Alam, Red Sea",
    category: "Coast & Marine",
    moods: ["Nature", "Adventure", "Beach", "Relaxation"],
    rating: 4.88,
    reviewsCount: 33,
    isActive: true,
  },
  {
    name: "Wadi El-Hitan Desert Whale Valley & Starlight Camp",
    description: "Venture deep into the UNESCO World Heritage desert of Fayoum. Walk amongst prehistoric 40-million-year-old fossilized whale skeletons emerging from wind-carved sandstone formations, then gather by an open fire at Magic Lake under a cathedral of the Milky Way.",
    images: [
      "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1544986581-efac024faf62?auto=format&fit=crop&w=1200&q=80"
    ],
    price: 2600,
    duration: 2,
    location: "Fayoum, Western Desert",
    category: "Nature",
    moods: ["Adventure", "Nature", "Photography", "Quiet Corners"],
    rating: 4.91,
    reviewsCount: 26,
    isActive: true,
  },
  {
    name: "Mount Sinai Dawn Pilgrimage & Saint Catherine",
    description: "Ascend Mount Sinai under a canopy of desert constellations along the Camel Path, reaching the summit as dawn breaks across jagged granite peaks in waves of crimson and violet. Descend to the ancient fortified 6th-century Monastery of Saint Catherine and its sacred library.",
    images: [
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80"
    ],
    price: 2850,
    duration: 2,
    location: "Saint Catherine, South Sinai",
    category: "Historical",
    moods: ["History", "Adventure", "Golden Hour", "Photography"],
    rating: 4.94,
    reviewsCount: 39,
    isActive: true,
  }
];

async function seedDatabase() {
  const uri = process.env.DATABASE_URL || process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI or DATABASE_URL is required in .env");
  }

  console.log("Connecting to MongoDB Atlas...");
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
  console.log("Connected successfully!");

  // 1. Categories & Moods
  console.log("Seeding Categories & Moods...");
  for (const item of [...DEFAULT_CATEGORIES, ...DEFAULT_MOODS]) {
    await Category.findOneAndUpdate(
      { name: item.name, type: item.type },
      { $set: item },
      { upsert: true, new: true }
    );
  }
  console.log(`✅ Ensured ${DEFAULT_CATEGORIES.length} Categories and ${DEFAULT_MOODS.length} Moods.`);

  // 2. Users
  console.log("Seeding Voyager Profiles...");
  const hashedPassword = await bcrypt.hash("EchoEgypt2025!", 12);

  const USERS_DATA = [
    {
      name: "Yara El-Husseini",
      email: "yara.husseini@echoegypt.com",
      password: hashedPassword,
      role: "user",
      badge: "Verified Sacred Dawn Voyager",
      dossierNumber: "VOYAGER DOSSIER #09-6645",
      passportLevel: "Tier III",
      location: "Cairo, Egypt",
      bio: "Heritage photographer and slow-voyager capturing silent desert wadis and ancient Nile dawn light.",
      image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
    },
    {
      name: "Kareem Mansour",
      email: "kareem.mansour@echoegypt.com",
      password: hashedPassword,
      role: "user",
      badge: "Nubian River Chronicler",
      dossierNumber: "VOYAGER DOSSIER #04-8812",
      passportLevel: "Tier IV",
      location: "Aswan, Egypt",
      bio: "Felucca sailor and oral historian exploring Upper Egypt through sound, silence, and river lore.",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
    },
    {
      name: "Layla Nour",
      email: "layla.nour@echoegypt.com",
      password: hashedPassword,
      role: "user",
      badge: "Sinai Desert Wanderer",
      dossierNumber: "VOYAGER DOSSIER #12-3390",
      passportLevel: "Tier II",
      location: "Dahab, South Sinai",
      bio: "Freediver and desert wanderer charting coastal reefs and Bedouin mountain paths.",
      image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80",
    },
    {
      name: "Omar Farouk",
      email: "omar.farouk@echoegypt.com",
      password: hashedPassword,
      role: "user",
      badge: "Mamluk Heritage Conservator",
      dossierNumber: "VOYAGER DOSSIER #07-1124",
      passportLevel: "Tier III",
      location: "Al-Darb Al-Ahmar, Cairo",
      bio: "Architectural documentarian chronicling historic guilds and craftsmen across historic Cairo.",
      image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
    },
  ];

  const userDocs = {};
  for (const u of USERS_DATA) {
    let doc = await User.findOne({ email: u.email });
    if (!doc) {
      doc = await User.create(u);
    } else {
      await User.updateOne({ _id: doc._id }, { $set: { ...u, password: doc.password } });
    }
    userDocs[u.email] = doc;
  }

  // Ensure Admin user also has rich profile details
  await User.updateOne(
    { email: "zizoelsadany5@gmail.com" },
    {
      $set: {
        role: "admin",
        badge: "Chief Expedition Curator & Admin",
        dossierNumber: "DIRECTORATE DOSSIER #01-0001",
        passportLevel: "Master Sentinel",
        location: "Alexandria & Cairo, Egypt",
        bio: "Director of Curated Expeditions and sanctuary architect at ECHO Egypt.",
        image: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80",
      }
    }
  );
  console.log(`✅ Seeded ${USERS_DATA.length} Explorer accounts + Updated Admin profile.`);

  // 3. Experiences
  console.log("Seeding Egyptian Experiences...");
  const experienceDocs = [];
  for (const exp of EXPERIENCES_DATA) {
    const existing = await Experience.findOne({ name: exp.name });
    if (existing) {
      await Experience.updateOne({ _id: existing._id }, { $set: exp });
      experienceDocs.push(existing);
    } else {
      const created = await Experience.create(exp);
      experienceDocs.push(created);
    }
  }
  console.log(`✅ Seeded ${experienceDocs.length} Egyptian luxury experiences.`);

  // 4. Memories (Living Chronicles)
  console.log("Seeding Living Memories...");
  const MEMORIES_DATA = [
    {
      user: userDocs["yara.husseini@echoegypt.com"]._id,
      experience: experienceDocs.find(e => e.name.includes("Elephantine"))?._id || experienceDocs[0]._id,
      title: "Sacred Dawn over Abu Simbel & The Great Silence",
      description: "We avoided the mid-day bus rush by arriving at 4:30 AM in the chill desert wind. Watching the first beam of sunlight illuminate Ramesses II and Amun inside the sacred sanctuary in near-total silence transformed everything I thought I understood about Egypt's ancient rhythm.",
      images: [
        "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&w=1200&q=80"
      ],
      rating: 5,
      isActive: true,
    },
    {
      user: userDocs["kareem.mansour@echoegypt.com"]._id,
      experience: experienceDocs.find(e => e.name.includes("Elephantine"))?._id || experienceDocs[0]._id,
      title: "Captain Hamada's Northern Wind on the Aswan Nile",
      description: "Captain Hamada cut the auxiliary motor, unhitched the lateen sail to catch the calm breeze, and served piping hot mint tea in clay mugs. For two hours between palm shadows and granite boulders, time genuinely stood still.",
      images: [
        "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80"
      ],
      rating: 5,
      isActive: true,
    },
    {
      user: userDocs["layla.nour@echoegypt.com"]._id,
      experience: experienceDocs.find(e => e.name.includes("Dahab"))?._id || experienceDocs[1]._id,
      title: "Morning Solitude at Ras Abu Galum Lagoon",
      description: "Traveled by camel at dawn from the Blue Hole along the cliffside path. Floating in the mirror-smooth lagoon while the Bedouin hosts roasted fresh sea bream over acacia wood was an encounter of pure peace.",
      images: [
        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80"
      ],
      rating: 5,
      isActive: true,
    },
    {
      user: userDocs["omar.farouk@echoegypt.com"]._id,
      experience: experienceDocs.find(e => e.name.includes("Al-Darb Al-Ahmar"))?._id || experienceDocs[2]._id,
      title: "The Copper Rhythm of Al-Darb Al-Ahmar",
      description: "Spent four hours in Uncle Hassan's workshop watching him hand-chisel floral Mamluk arabesques onto a massive brass tray. The stories he shared about his grandfather's apprenticeship revealed a living Egypt that history books never capture.",
      images: [
        "https://images.unsplash.com/photo-1572252009286-268acec5ca0a?auto=format&fit=crop&w=1200&q=80"
      ],
      rating: 5,
      isActive: true,
    },
    {
      user: userDocs["yara.husseini@echoegypt.com"]._id,
      experience: experienceDocs.find(e => e.name.includes("Alexandria"))?._id || experienceDocs[0]._id,
      title: "Seawall Dusks & Sea-Salt Coffee in Alexandria",
      description: "Wandering down the Bahary pier right before sunset. The amber light reflected off the white dome of Abu al-Abbas mosque while fishermen mended their turquoise nets. Alexandria murmured her secret romance.",
      images: [
        "https://images.unsplash.com/photo-1568322445389-f64ac2515020?auto=format&fit=crop&w=1200&q=80"
      ],
      rating: 5,
      isActive: true,
    },
    {
      user: userDocs["kareem.mansour@echoegypt.com"]._id,
      experience: experienceDocs.find(e => e.name.includes("Siwa"))?._id || experienceDocs[1]._id,
      title: "Weightless in the Turquoise Wells of Siwa",
      description: "Floating in the hypersaline hot springs of Siwa with nothing but white salt crystals beneath and emerald palm fronds above. The silence of the Western Desert cures every ounce of modern fatigue.",
      images: [
        "https://images.unsplash.com/photo-1544986581-efac024faf62?auto=format&fit=crop&w=1200&q=80"
      ],
      rating: 5,
      isActive: true,
    }
  ];

  for (const m of MEMORIES_DATA) {
    const existing = await Memory.findOne({ title: m.title });
    if (existing) {
      await Memory.updateOne({ _id: existing._id }, { $set: m });
    } else {
      await Memory.create(m);
    }
  }
  console.log(`✅ Seeded ${MEMORIES_DATA.length} Curated Traveler Memories.`);

  // 5. Trips (Planned Expeditions)
  console.log("Seeding Planned Expeditions (Trips)...");
  const TRIPS_DATA = [
    {
      user: userDocs["yara.husseini@echoegypt.com"]._id,
      title: "Sacred Upper Egypt Autumn Expedition",
      destination: "Luxor & Aswan, Nile Valley",
      startDate: new Date("2026-12-01"),
      endDate: new Date("2026-12-08"),
      budget: 8500,
      notes: "Focusing on early dawn photography at Theban tombs and quiet afternoon sails around Elephantine Island.",
      experiences: [
        experienceDocs.find(e => e.name.includes("Theban"))?._id,
        experienceDocs.find(e => e.name.includes("Elephantine"))?._id,
      ].filter(Boolean),
      isActive: true,
    },
    {
      user: userDocs["layla.nour@echoegypt.com"]._id,
      title: "Sinai Star-Trail & Coral Lagoon Odyssey",
      destination: "Dahab & Saint Catherine, South Sinai",
      startDate: new Date("2026-11-25"),
      endDate: new Date("2026-11-30"),
      budget: 5400,
      notes: "Night pilgrimage up Mount Sinai followed by 3 days of reef diving in Dahab.",
      experiences: [
        experienceDocs.find(e => e.name.includes("Mount Sinai"))?._id,
        experienceDocs.find(e => e.name.includes("Dahab"))?._id,
      ].filter(Boolean),
      isActive: true,
    },
    {
      user: userDocs["kareem.mansour@echoegypt.com"]._id,
      title: "Western Oasis Heritage & Salt Solitude",
      destination: "Siwa Oasis, Western Desert",
      startDate: new Date("2027-01-15"),
      endDate: new Date("2027-01-20"),
      budget: 7200,
      notes: "Eco-lodge retreat, salt baths, and exploration of Shali Fortress ruins.",
      experiences: [
        experienceDocs.find(e => e.name.includes("Siwa"))?._id,
      ].filter(Boolean),
      isActive: true,
    }
  ];

  for (const t of TRIPS_DATA) {
    const existing = await Trip.findOne({ title: t.title });
    if (existing) {
      await Trip.updateOne({ _id: existing._id }, { $set: t });
    } else {
      await Trip.create(t);
    }
  }
  console.log(`✅ Seeded ${TRIPS_DATA.length} Expedition Itineraries.`);

  console.log("\n🎉 ALL SEED DATA SUCCESSFULLY SYNCED INTO MONGODB ATLAS!");
  await mongoose.disconnect();
  console.log("Database connection closed.");
}

seedDatabase().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
