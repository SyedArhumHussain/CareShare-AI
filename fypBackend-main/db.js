const mongoose = require('mongoose');
require('dotenv').config();

// Last database connection error, reported by GET /health so a failed
// connection on the host can be diagnosed without reading server logs.
let lastError = null;

mongoose.set('strictQuery', false);
mongoose.connect(process.env.mongo_URL || process.env.MONGO_URL, { serverSelectionTimeoutMS: 15000 })
  .then(() => {
    lastError = null;
    console.log('connected to database');
  })
  .catch((err) => {
    lastError = err;
    console.log('could not connect to db ', err);
  });

mongoose.connection.on('error', (err) => { lastError = err; });
mongoose.connection.on('connected', () => { lastError = null; });

const STATES = ['disconnected', 'connected', 'connecting', 'disconnecting'];

function dbStatus() {
  return {
    database: STATES[mongoose.connection.readyState] || 'unknown',
    mongoUrlSet: Boolean(process.env.mongo_URL || process.env.MONGO_URL),
    error: lastError ? `${lastError.codeName || lastError.name}: ${lastError.message}` : null,
  };
}

module.exports = mongoose;
module.exports.dbStatus = dbStatus;
