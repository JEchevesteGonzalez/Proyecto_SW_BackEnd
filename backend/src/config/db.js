const mongoose = require('mongoose');
const config = require('./index');

async function connectDB() {
    await mongoose.connect(config.mongoUri);
    console.log('Conectado a MongoDB');
}

async function disconnectDB() {
    await mongoose.disconnect();
}

module.exports = { connectDB, disconnectDB };