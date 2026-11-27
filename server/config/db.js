const mongoose = require('mongoose');

let isConnected = false;

const connectDB = async (retryCount = 5, retryInterval = 5000) => {
  if (isConnected) {
    console.log('[DB] Using existing MongoDB connection');
    return;
  }

  const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/eventsphere';

  const options = {
    autoIndex: true, // Auto build indexes in development/production
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  };

  for (let attempt = 1; attempt <= retryCount; attempt++) {
    try {
      console.log(`[DB] Attempting connection to MongoDB (Attempt ${attempt}/${retryCount})...`);
      const conn = await mongoose.connect(mongoURI, options);
      isConnected = conn.connections[0].readyState === 1;

      console.log(`[DB] MongoDB Connected successfully: ${conn.connection.host}/${conn.connection.name}`);

      mongoose.connection.on('error', (err) => {
        console.error(`[DB] MongoDB runtime error: ${err.message}`);
      });

      mongoose.connection.on('disconnected', () => {
        console.warn('[DB] MongoDB disconnected. Reconnection will be handled automatically.');
        isConnected = false;
      });

      return conn;
    } catch (error) {
      console.error(`[DB] Connection attempt ${attempt} failed: ${error.message}`);
      if (attempt === retryCount) {
        console.error('[DB] All connection retry attempts exhausted.');
        if (process.env.NODE_ENV === 'production') {
          process.exit(1);
        }
      } else {
        console.log(`[DB] Waiting ${retryInterval / 1000}s before next retry...`);
        await new Promise((resolve) => setTimeout(resolve, retryInterval));
      }
    }
  }
};

module.exports = connectDB;
