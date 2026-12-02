const http = require('http');
const app = require('./app');
const connectDB = require('./config/db');
const config = require('./config/env');
const { initSocket } = require('./sockets/socketManager');
const { seedInitialData } = require('./services/seedService');

const server = http.createServer(app);

initSocket(server);

const startServer = async () => {
  try {
    await connectDB();
    try {
      const seedResult = await seedInitialData({ force: false });
      if (seedResult.seeded) {
        console.log(`Auto-seeded initial dataset (${seedResult.showsCount} shows).`);
      }
    } catch (seedError) {
      console.error('Auto-seed check failed:', seedError.message);
    }
    server.listen(config.PORT, () => {
      console.log(`Server listening on port ${config.PORT} in ${config.NODE_ENV} mode.`);
    });
  } catch (error) {
    console.error('Server startup failed:', error.message);
    process.exit(1);
  }
};

startServer();

process.on('unhandledRejection', (err) => {
  console.error('Unhandled rejection:', err && err.message ? err.message : err);
  process.exit(1);
});
