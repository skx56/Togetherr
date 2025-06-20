const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const connectionsRoutes = require('./routes/connections');
const hangoutsRoutes = require('./routes/hangouts');

// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/connections', connectionsRoutes);
app.use('/api/hangouts', hangoutsRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Server is running' });
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`For OTP demonstration, use code: 123456`);
});

module.exports = app;
