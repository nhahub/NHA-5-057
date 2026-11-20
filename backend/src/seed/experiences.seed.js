const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../../.env"), quiet: true });

const mongoose = require("mongoose");
const Experience = require("../models/experience.model");
const connectDB = require("../config/database");

const demoExperiences = [
  {
    name: "Pyramids Sunrise Walk",
    description: "See the Giza pyramids in the soft morning light and explore the plateau with time for photos.",
    images: ["https://images.unsplash.com/photo-1503177119275-0aa32b3a9368?auto=format&fit=crop&w=1200&q=80"],
    price: 450,
    duration: 3,
    location: "Giza, Cairo",
    moods: ["History", "Culture", "Photography"],
    category: "Historical",
    rating: 4.9,
    reviewsCount: 18,
  },
  {
    name: "Khan el-Khalili Food Walk",
    description: "Taste Egyptian street food and discover the lanes and historic atmosphere of Khan el-Khalili.",
    images: ["https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=80"],
    price: 350,
    duration: 2,
    location: "Khan el-Khalili, Cairo",
    moods: ["Food", "Culture", "Photography"],
    category: "Food",
    rating: 4.7,
    reviewsCount: 12,
  },
  {
    name: "White Desert Stargazing Camp",
    description: "Spend an evening among the White Desert formations with a camp dinner and a clear-sky stargazing stop.",
    images: ["https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1200&q=80"],
    price: 1800,
    duration: 12,
    location: "Farafra, New Valley",
    moods: ["Adventure", "Nature", "Photography"],
    category: "Adventure",
    rating: 4.9,
    reviewsCount: 9,
  },
  {
    name: "Siwa Oasis Salt Lakes",
    description: "Relax by Siwa's salt lakes and enjoy a slow-paced visit to the surrounding oasis landscape.",
    images: ["https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80"],
    price: 600,
    duration: 4,
    location: "Siwa, Matrouh",
    moods: ["Relaxation", "Nature", "Photography"],
    category: "Relaxation",
    rating: 4.8,
    reviewsCount: 15,
  },
  {
    name: "Luxor Temple After Dark",
    description: "Explore Luxor Temple in the evening when its columns and statues are illuminated.",
    images: ["https://images.unsplash.com/photo-1568322445389-f64ac2515020?auto=format&fit=crop&w=1200&q=80"],
    price: 500,
    duration: 2,
    location: "Luxor",
    moods: ["History", "Culture", "Photography"],
    category: "Historical",
    rating: 4.8,
    reviewsCount: 21,
  },
  {
    name: "Dahab Blue Hole Snorkeling",
    description: "Spend a few hours by the Red Sea with a guided snorkeling session suitable for confident swimmers.",
    images: ["https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=80"],
    price: 700,
    duration: 4,
    location: "Blue Hole, Dahab",
    moods: ["Beach", "Adventure", "Nature"],
    category: "Adventure",
    rating: 4.7,
    reviewsCount: 14,
  },
  {
    name: "Alexandria Corniche Sunset",
    description: "Take a relaxed coastal walk along the Corniche and watch the sun set over the Mediterranean.",
    images: ["https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80"],
    price: 250,
    duration: 2,
    location: "Alexandria",
    moods: ["Beach", "Relaxation", "Photography"],
    category: "Relaxation",
    rating: 4.6,
    reviewsCount: 11,
  },
  {
    name: "Aswan Felucca at Sunset",
    description: "Sail the Nile on a traditional felucca and enjoy a calm sunset view of Aswan's riverbanks.",
    images: ["https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1200&q=80"],
    price: 550,
    duration: 2,
    location: "Aswan",
    moods: ["Relaxation", "Nature", "Culture"],
    category: "Nature",
    rating: 4.8,
    reviewsCount: 17,
  },
];

async function seedExperiences() {
  await connectDB();

  try {
    let inserted = 0;
    let alreadyPresent = 0;

    for (const experience of demoExperiences) {
      const result = await Experience.updateOne(
        { name: experience.name, location: experience.location },
        { $setOnInsert: experience },
        { upsert: true, runValidators: true, setDefaultsOnInsert: true }
      );

      if (result.upsertedCount) inserted += 1;
      else alreadyPresent += 1;
    }

    console.log(`Experience seed complete: ${inserted} added, ${alreadyPresent} already existed.`);
  } finally {
    await mongoose.disconnect();
  }
}

if (require.main === module) {
  seedExperiences().catch(async (error) => {
    console.error(`Experience seed failed: ${error.message}`);
    await mongoose.disconnect().catch(() => {});
    process.exitCode = 1;
  });
}

module.exports = { demoExperiences, seedExperiences };
