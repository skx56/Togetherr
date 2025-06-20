const express = require('express');
const router = express.Router();

// Mock connections data
const mockConnections = [
  { id: 'friend1', name: 'Alex Johnson', bio: 'Music lover & hiking enthusiast', imageUrl: 'https://randomuser.me/api/portraits/men/32.jpg', degree: 1 },
  { id: 'friend2', name: 'Jamie Smith', bio: 'Food blogger & coffee addict', imageUrl: 'https://randomuser.me/api/portraits/women/44.jpg', degree: 1 },
  { id: 'friend3', name: 'Taylor Wilson', bio: 'Tech geek & movie buff', imageUrl: 'https://randomuser.me/api/portraits/men/62.jpg', degree: 1 },
  { id: 'friend4', name: 'Jordan Lee', bio: 'Fitness coach & adventure seeker', imageUrl: 'https://randomuser.me/api/portraits/women/58.jpg', degree: 1 },
  { id: 'friend5', name: 'Casey Brown', bio: 'Photographer & travel enthusiast', imageUrl: 'https://randomuser.me/api/portraits/men/91.jpg', degree: 1 },
  { id: 'friend6', name: 'Avery Miller', bio: 'Artist & design lover', imageUrl: 'https://randomuser.me/api/portraits/women/29.jpg', degree: 1 },
  { id: 'friend7', name: 'Riley Davis', bio: 'Writer & bookworm', imageUrl: 'https://randomuser.me/api/portraits/men/45.jpg', degree: 1 },
  { id: 'friend8', name: 'Morgan Clark', bio: 'Chef & foodie', imageUrl: 'https://randomuser.me/api/portraits/women/63.jpg', degree: 1 },
  { id: 'friend9', name: 'Sam Garcia', bio: 'Software developer & gamer', imageUrl: 'https://randomuser.me/api/portraits/men/75.jpg', degree: 2, mutualFriends: ['friend1', 'friend3'] },
  { id: 'friend10', name: 'Quinn Martinez', bio: 'Yoga instructor & wellness advocate', imageUrl: 'https://randomuser.me/api/portraits/women/81.jpg', degree: 2, mutualFriends: ['friend2'] },
  { id: 'friend11', name: 'Drew Lopez', bio: 'Musician & concert goer', imageUrl: 'https://randomuser.me/api/portraits/men/22.jpg', degree: 2, mutualFriends: ['friend4', 'friend5'] },
  { id: 'friend12', name: 'Reese Rodriguez', bio: 'Entrepreneur & business coach', imageUrl: 'https://randomuser.me/api/portraits/women/15.jpg', degree: 2, mutualFriends: ['friend6'] },
  { id: 'friend13', name: 'Finley Hall', bio: 'Architect & design enthusiast', imageUrl: 'https://randomuser.me/api/portraits/men/36.jpg', degree: 2, mutualFriends: ['friend7', 'friend8'] },
  { id: 'friend14', name: 'Parker Young', bio: 'Environmental scientist & nature lover', imageUrl: 'https://randomuser.me/api/portraits/women/55.jpg', degree: 2, mutualFriends: ['friend1'] },
  { id: 'friend15', name: 'Rowan Moore', bio: 'Teacher & education advocate', imageUrl: 'https://randomuser.me/api/portraits/men/18.jpg', degree: 2, mutualFriends: ['friend2', 'friend7'] }
];

// Track pending connection requests
let pendingRequests = [
  { id: 'req1', userId: 'friend9', status: 'pending', createdAt: '2025-06-18T14:30:00Z' },
  { id: 'req2', userId: 'friend11', status: 'pending', createdAt: '2025-06-19T09:15:00Z' }
];

// Get all connections
router.get('/', (req, res) => {
  res.status(200).json({ connections: mockConnections });
});

// Get pending connection requests
router.get('/requests', (req, res) => {
  res.status(200).json({ requests: pendingRequests });
});

// Send connection request
router.post('/request', (req, res) => {
  const { userId, message } = req.body;
  
  if (!userId) {
    return res.status(400).json({ error: 'User ID is required' });
  }
  
  // Check if a request already exists
  const existingRequest = pendingRequests.find(req => req.userId === userId);
  
  if (existingRequest) {
    return res.status(400).json({ error: 'Request already pending for this user' });
  }
  
  // Create a new request
  const newRequest = {
    id: `req-${Date.now()}`,
    userId,
    message: message || '',
    status: 'pending',
    createdAt: new Date().toISOString()
  };
  
  pendingRequests.push(newRequest);
  
  res.status(201).json({ 
    message: 'Connection request sent successfully',
    request: newRequest
  });
});

// Approve connection request
router.post('/approve', (req, res) => {
  const { requestId } = req.body;
  
  if (!requestId) {
    return res.status(400).json({ error: 'Request ID is required' });
  }
  
  // Find the request
  const requestIndex = pendingRequests.findIndex(req => req.id === requestId);
  
  if (requestIndex === -1) {
    return res.status(404).json({ error: 'Request not found' });
  }
  
  // Get the user ID from the request
  const userId = pendingRequests[requestIndex].userId;
  
  // Find the connection in second degree
  const connectionIndex = mockConnections.findIndex(conn => conn.id === userId);
  
  if (connectionIndex === -1) {
    return res.status(404).json({ error: 'Connection not found' });
  }
  
  // Update the connection to first degree
  mockConnections[connectionIndex].degree = 1;
  delete mockConnections[connectionIndex].mutualFriends;
  
  // Update the request status
  pendingRequests[requestIndex].status = 'approved';
  
  res.status(200).json({ 
    message: 'Connection request approved successfully',
    connection: mockConnections[connectionIndex]
  });
});

// Decline connection request
router.post('/decline', (req, res) => {
  const { requestId } = req.body;
  
  if (!requestId) {
    return res.status(400).json({ error: 'Request ID is required' });
  }
  
  // Find the request
  const requestIndex = pendingRequests.findIndex(req => req.id === requestId);
  
  if (requestIndex === -1) {
    return res.status(404).json({ error: 'Request not found' });
  }
  
  // Remove the request
  pendingRequests.splice(requestIndex, 1);
  
  res.status(200).json({ message: 'Connection request declined successfully' });
});

// Select friends for onboarding
router.post('/select-friends', (req, res) => {
  const { friendIds } = req.body;
  
  if (!friendIds || !Array.isArray(friendIds)) {
    return res.status(400).json({ error: 'Friend IDs array is required' });
  }
  
  // Filter connections to only include selected friends
  const selectedConnections = mockConnections.filter(conn => friendIds.includes(conn.id));
  
  res.status(200).json({ 
    message: 'Friends selected successfully',
    connections: selectedConnections
  });
});

module.exports = router;
