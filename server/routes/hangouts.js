const express = require('express');
const router = express.Router();

// Mock hangout data
let mockHangouts = [
  { 
    id: 'hangout1', 
    title: 'Coffee at Central Park',
    description: 'Let\'s grab coffee and walk around the park',
    activity: 'coffee and walk',
    createdBy: 'currentUser',
    createdAt: '2025-06-19T14:00:00Z',
    date: '2025-06-21T16:00:00Z',
    participants: ['friend1', 'friend2', 'friend4'],
    status: 'confirmed'
  },
  { 
    id: 'hangout2', 
    title: 'Movie Night',
    description: 'Watching the new action movie at Cinema City',
    activity: 'movie',
    createdBy: 'friend1',
    createdAt: '2025-06-18T18:30:00Z',
    date: '2025-06-22T19:00:00Z',
    participants: ['currentUser', 'friend3', 'friend5'],
    status: 'confirmed'
  },
  { 
    id: 'hangout3', 
    title: 'Beach Day',
    description: 'Spending the day at Sunset Beach, bring sunscreen!',
    activity: 'beach',
    createdBy: 'currentUser',
    createdAt: '2025-06-15T09:00:00Z',
    date: '2025-06-23T10:00:00Z',
    participants: ['friend2', 'friend6', 'friend7'],
    pendingApprovals: ['friend9'], // 2nd degree connection pending approval
    status: 'pending'
  }
];

// Get all hangouts
router.get('/', (req, res) => {
  res.status(200).json({ hangouts: mockHangouts });
});

// Get a specific hangout
router.get('/:id', (req, res) => {
  const { id } = req.params;
  const hangout = mockHangouts.find(h => h.id === id);
  
  if (!hangout) {
    return res.status(404).json({ error: 'Hangout not found' });
  }
  
  res.status(200).json({ hangout });
});

// Create a new hangout
router.post('/', (req, res) => {
  const { title, description, activity, date, participants, pendingApprovals } = req.body;
  
  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }
  
  if (!participants || !Array.isArray(participants) || participants.length === 0) {
    return res.status(400).json({ error: 'At least one participant is required' });
  }
  
  // Check if there are pending approvals
  const needsApproval = pendingApprovals && pendingApprovals.length > 0;
  
  // Create a new hangout
  const newHangout = {
    id: `hangout-${Date.now()}`,
    title,
    description: description || '',
    activity: activity || '',
    createdBy: 'currentUser',
    createdAt: new Date().toISOString(),
    date: date || new Date().toISOString(),
    participants: participants || [],
    pendingApprovals: pendingApprovals || [],
    status: needsApproval ? 'pending' : 'confirmed'
  };
  
  mockHangouts.push(newHangout);
  
  res.status(201).json({ 
    message: 'Hangout created successfully',
    hangout: newHangout
  });
});

// Approve a participant for a hangout
router.post('/:id/approve', (req, res) => {
  const { id } = req.params;
  const { participantId } = req.body;
  
  if (!participantId) {
    return res.status(400).json({ error: 'Participant ID is required' });
  }
  
  // Find the hangout
  const hangoutIndex = mockHangouts.findIndex(h => h.id === id);
  
  if (hangoutIndex === -1) {
    return res.status(404).json({ error: 'Hangout not found' });
  }
  
  // Check if the participant is in pendingApprovals
  const pendingIndex = mockHangouts[hangoutIndex].pendingApprovals ? 
    mockHangouts[hangoutIndex].pendingApprovals.indexOf(participantId) : -1;
  
  if (pendingIndex === -1) {
    return res.status(400).json({ error: 'Participant not found in pending approvals' });
  }
  
  // Move participant from pendingApprovals to participants
  mockHangouts[hangoutIndex].pendingApprovals.splice(pendingIndex, 1);
  mockHangouts[hangoutIndex].participants.push(participantId);
  
  // If no more pending approvals, update status
  if (!mockHangouts[hangoutIndex].pendingApprovals.length) {
    mockHangouts[hangoutIndex].status = 'confirmed';
  }
  
  res.status(200).json({ 
    message: 'Participant approved successfully',
    hangout: mockHangouts[hangoutIndex]
  });
});

// Respond to a hangout invite
router.post('/:id/respond', (req, res) => {
  const { id } = req.params;
  const { response } = req.body;
  
  if (!response || !['accept', 'decline'].includes(response)) {
    return res.status(400).json({ error: 'Valid response (accept/decline) is required' });
  }
  
  // Find the hangout
  const hangoutIndex = mockHangouts.findIndex(h => h.id === id);
  
  if (hangoutIndex === -1) {
    return res.status(404).json({ error: 'Hangout not found' });
  }
  
  if (response === 'accept') {
    // Ensure the current user is in participants
    if (!mockHangouts[hangoutIndex].participants.includes('currentUser')) {
      mockHangouts[hangoutIndex].participants.push('currentUser');
    }
  } else {
    // Remove the current user from participants
    const participantIndex = mockHangouts[hangoutIndex].participants.indexOf('currentUser');
    if (participantIndex !== -1) {
      mockHangouts[hangoutIndex].participants.splice(participantIndex, 1);
    }
  }
  
  res.status(200).json({ 
    message: `Hangout invitation ${response === 'accept' ? 'accepted' : 'declined'} successfully`,
    hangout: mockHangouts[hangoutIndex]
  });
});

module.exports = router;
