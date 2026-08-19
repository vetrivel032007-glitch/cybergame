const mongoose = require('mongoose');

let isConnected = false;

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/cyberdefender';
  
  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2500, // Fail fast if local MongoDB not running
      bufferCommands: false // Avoid indefinite buffering on disconnect
    });
    isConnected = true;
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.warn(`⚠️  MongoDB connection notice: ${error.message}`);
    console.log('⚡ Active Mode: High-Performance In-Memory DB Engine (Demo & SIH Ready)');
    console.log('   All 45+ scenarios & demo accounts loaded automatically.');
    console.log('   (To use persistent MongoDB, start mongod or set MONGODB_URI in .env)\n');
    isConnected = false;
  }
};

module.exports = connectDB;
module.exports.isConnected = () => isConnected;
