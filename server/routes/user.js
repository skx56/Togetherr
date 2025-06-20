const express = require('express');
const router = express.Router();

// Mock user data
let userData = {
  id: 'user-123',
  phoneNumber: '+1234567890',
  name: 'Demo User',
  bio: 'I love hanging out with friends and trying new activities!',
  profileImage: 'https://randomuser.me/api/portraits/men/1.jpg',
  hasCompletedOnboarding: true
};

// Get user profile
router.get('/profile', (req, res) => {
  res.status(200).json({ profile: userData });
});

// Update user profile
router.put('/profile', (req, res) => {
  const { name, bio, phoneNumber } = req.body;
  
  // Update fields if provided
  if (name) userData.name = name;
  if (bio !== undefined) userData.bio = bio;
  if (phoneNumber) userData.phoneNumber = phoneNumber;
  
  res.status(200).json({ 
    message: 'Profile updated successfully',
    profile: userData
  });
});

// Upload profile image (mock)
router.post('/profile-image', (req, res) => {
  const { imageUri } = req.body;
  
  if (!imageUri) {
    return res.status(400).json({ error: 'Image URI is required' });
  }
  
  // In a real app, we would upload the image to a cloud storage
  userData.profileImage = imageUri;
  
  res.status(200).json({ 
    message: 'Profile image updated successfully',
    profileImage: imageUri
  });
});

// Complete onboarding
router.post('/complete-onboarding', (req, res) => {
  userData.hasCompletedOnboarding = true;
  
  res.status(200).json({ 
    message: 'Onboarding completed successfully',
    user: userData
  });
});

module.exports = router;
