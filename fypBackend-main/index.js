require('dotenv').config();
// Hosting panels (e.g. Hostinger) only allow UPPERCASE env var names.
// Accept MONGO_URL / JWT_SECRET as aliases for the lowercase names the code uses.
process.env.mongo_URL = process.env.mongo_URL || process.env.MONGO_URL;
process.env.jwt_secret = process.env.jwt_secret || process.env.JWT_SECRET;
const express = require('express');
const app = express();
const port = process.env.PORT || 4000;
const bodyParser = require('body-parser');
console.log('Initializing server...');

// Express 4 does not catch errors thrown by async route handlers. Log them
// instead of letting one failed request take the whole server down.
process.on('unhandledRejection', (err) => {
    console.error('Unhandled promise rejection:', err);
});

// Connect to database
const { dbStatus } = require('./db');
console.log('Database connection initialized');

// Load models
console.log('Loading models...');
require('./model/User');
require('./model/Ask');
require('./model/Donate');
require('./model/Contact');
require('./model/MedicineRequest');
console.log('Models loaded successfully');

// Configure middleware
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '50mb' }));
const cors = require("cors");
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '50mb' }));

// Load route modules
console.log('Configuring routes...');
const authRoutes = require('./routes/authRoutes');
const requireToken = require('./middleware/authTokenRequired');
const askRoutes = require("./routes/askRoutes");
const donateRoutes = require("./routes/donateRoutes");
const contactRoutes = require("./routes/contactRoutes");
const medicineRequestRoutes = require("./routes/medicineRequestRoutes");
const ocrRoutes = require("./routes/ocrRoutes");
const geminiRoutes = require("./routes/geminiRoutes");

// Serve uploaded files
console.log('Configuring static file serving...');
app.use('/uploads', express.static('uploads'));
console.log('Static file serving configured successfully');

// Register routes
console.log('Registering routes...');
app.use(authRoutes);
app.use(askRoutes);
app.use(donateRoutes);
app.use(contactRoutes);
app.use(medicineRequestRoutes);
app.use(ocrRoutes);
app.use(geminiRoutes);
console.log('Routes registered successfully');

// Test route
app.get('/',(req,res) => {
    res.send({ message: 'Server is running' });
    console.log('Home route accessed');
});

// Health check: reports whether the database connection is working
app.get('/health', (req, res) => {
    const status = dbStatus();
    res.status(status.database === 'connected' ? 200 : 503).send(status);
});

// Start server
app.listen(port, () => {
    console.log('Server running on port ' + port);
    console.log('API Base URL: http://localhost:' + port);
});
