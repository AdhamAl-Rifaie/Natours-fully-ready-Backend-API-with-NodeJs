const path = require('path');
const env = require('dotenv');
env.config({ path: path.join(__dirname, 'config.env') });

const mongoose = require('mongoose');
const app = require('./app');

const DB = process.env.MONGO_URI;

mongoose
  .connect(DB)
  .then(() => console.log('MongoDB connection successful',mongoose.connection.name))
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

const PORT = parseInt(process.env.PORT, 10) || 3000;

function startServer(port, attemptsLeft = 3) {
  const server = app.listen(port, () => {
    console.log(`app running on port ${port}`);
  });

  server.on('error', (err) => {
    if (err && err.code === 'EADDRINUSE') {
      console.error(`Port ${port} is in use.`);
      if (attemptsLeft > 0) {
        const nextPort = port + 1;
        console.log(`Trying port ${nextPort} (attempts left: ${attemptsLeft - 1})`);
        setTimeout(() => startServer(nextPort, attemptsLeft - 1), 500);
      } else {
        console.error('No available ports found. Exiting.');
        process.exit(1);
      }
    } else {
      console.error('Server error:', err);
      process.exit(1);
    }
  });
}

startServer(PORT);