const mongoose = require('mongoose');
const config = require('../config/env');
const { seedInitialData } = require('../services/seedService');

const seedDatabase = async () => {
  try {
    await mongoose.connect(config.MONGO_URI);
    const result = await seedInitialData({ force: true });
    console.log(`Database seeded successfully (${result.showsCount} shows).`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Database seed failed:', error.message);
    process.exit(1);
  }
};

seedDatabase();
