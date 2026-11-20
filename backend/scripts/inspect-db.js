const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

async function main() {
  const uri = process.env.DATABASE_URL || process.env.MONGODB_URI;
  console.log('Connecting to:', uri ? uri.replace(/:[^:]*@/, ':***@') : 'NO URI');
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
  console.log('Connected successfully!');

  const collections = await mongoose.connection.db.listCollections().toArray();
  console.log('\nCollections found:');
  for (const c of collections) {
    const count = await mongoose.connection.db.collection(c.name).countDocuments();
    console.log(`- ${c.name}: ${count} documents`);
  }

  const User = require('../src/models/user.model');
  const Experience = require('../src/models/experience.model');
  const Memory = require('../src/models/memory.model');
  const Trip = require('../src/models/trip.model');
  const Category = require('../src/models/category.model');

  const users = await User.find({}, 'name email role').lean();
  console.log('\nUsers in DB:', users);

  const categories = await Category.find().lean();
  console.log('\nCategories in DB:', categories.length);

  const experiences = await Experience.find().lean();
  console.log('\nExperiences in DB:', experiences.length);

  const memories = await Memory.find().lean();
  console.log('\nMemories in DB:', memories.length);

  const trips = await Trip.find().lean();
  console.log('\nTrips in DB:', trips.length);

  await mongoose.disconnect();
}

main().catch(err => {
  console.error('Database connection error:', err);
  process.exit(1);
});
