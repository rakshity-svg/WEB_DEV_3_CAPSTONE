const http = require('http');
const app = require('./app');
const connectDB = require('./config/db');
const config = require('./config/env');
const { initSocket } = require('./sockets/socketManager');

const server = http.createServer(app);

initSocket(server);

const startServer = async () => {
  try {
    await connectDB();
    server.listen(config.PORT, () => {});
  } catch (error) {
    process.exit(1);
  }
};

startServer();

process.on('unhandledRejection', () => {
  process.exit(1);
});
