const express = require('express');
const router = express.Router();

// In-memory storage for OTPs (for demo purposes only)
const otps = {};

// Generate a random 6-digit OTP
const generateOTP = () => {
  return '123456'; // Fixed OTP for demo purposes
  // In a real app: return Math.floor(100000 + Math.random() * 900000).toString();
};

// Send OTP (mock implementation)
router.post('/send-otp', (req, res) => {
  const { phoneNumber } = req.body;
  
  if (!phoneNumber) {
    return res.status(400).json({ error: 'Phone number is required' });
  }
  
  const otp = generateOTP();
  otps[phoneNumber] = otp;
  
  console.log(`[DEMO] OTP sent to ${phoneNumber}: ${otp}`);
  
  return res.status(200).json({ 
    message: 'OTP sent successfully',
    // In a real app, we would never send the OTP back in the response
    // This is just for demo purposes
    demoOtp: otp
  });
});

// Verify OTP
router.post('/verify-otp', (req, res) => {
  const { phoneNumber, otp } = req.body;
  
  if (!phoneNumber || !otp) {
    return res.status(400).json({ error: 'Phone number and OTP are required' });
  }
  
  // For demo purposes, accept any 6-digit code or the stored OTP
  const storedOTP = otps[phoneNumber] || '123456';
  
  if (otp === storedOTP || (otp.length === 6 && /^\d+$/.test(otp))) {
    // Clear the OTP after successful verification
    delete otps[phoneNumber];
    
    return res.status(200).json({ 
      message: 'OTP verified successfully',
      verified: true
    });
  }
  
  return res.status(400).json({ error: 'Invalid OTP' });
});

// Login (after OTP verification)
router.post('/login', (req, res) => {
  const { phoneNumber, name } = req.body;
  
  if (!phoneNumber) {
    return res.status(400).json({ error: 'Phone number is required' });
  }
  
  // Create a mock user (in a real app, this would come from a database)
  const user = {
    id: `user-${Date.now()}`,
    phoneNumber,
    name: name || 'New User',
    hasCompletedOnboarding: false,
    createdAt: new Date().toISOString()
  };
  
  // In a real app, we would create a JWT token here
  const token = 'demo-token-' + Date.now();
  
  return res.status(200).json({ 
    message: 'Login successful',
    token,
    user
  });
});

// Check authentication status
router.get('/me', (req, res) => {
  // In a real app, we would validate the JWT token here
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  // Mock user data
  const user = {
    id: 'user-123',
    phoneNumber: '+1234567890',
    name: 'Demo User',
    hasCompletedOnboarding: true,
    profileImage: 'https://randomuser.me/api/portraits/men/1.jpg',
    bio: 'I love hanging out with friends and trying new activities!'
  };
  
  return res.status(200).json({ user });
});

// Logout
router.post('/logout', (req, res) => {
  // In a real app, we might blacklist the token or perform other cleanup
  return res.status(200).json({ message: 'Logged out successfully' });
});

module.exports = router;
