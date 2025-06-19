// Event Form Component - For creating and editing events
document.addEventListener('DOMContentLoaded', () => {
    const eventFormContainer = document.getElementById('event-form-container');
    
    if (eventFormContainer) {
        loadEventForm(eventFormContainer);
        
        // Set up back button functionality
        const backButton = document.getElementById('back-to-events');
        if (backButton) {
            backButton.addEventListener('click', () => {
                window.location.href = 'Events.html';
            });
        }
    }
});

function loadEventForm(container) {
    // Get event ID from URL if editing an existing event
    const urlParams = new URLSearchParams(window.location.search);
    const eventId = urlParams.get('id');
    
    // If eventId exists, we're editing an event, otherwise creating a new one
    const isEditing = !!eventId;
    
    // In a real app, we would fetch event details if editing
    let eventData = {};
    if (isEditing) {
        // Mock data for now, in a real app this would be fetched from API
        eventData = getEventById(eventId);
    }
    
    container.innerHTML = `
        <div class="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div class="md:col-span-2">
                    <div class="space-y-6">
                        <div>
                            <label for="event-title" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Event Title</label>
                            <input type="text" id="event-title" class="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-purple-600 focus:border-purple-600 block w-full" placeholder="Game Night, Birthday Bash, etc." value="${eventData.title || ''}">
                        </div>
                        
                        <div>
                            <label for="event-description" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                            <textarea id="event-description" rows="3" class="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-purple-600 focus:border-purple-600 block w-full" placeholder="What's this hangout about?">${eventData.description || ''}</textarea>
                        </div>
                        
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label for="event-date" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Date</label>
                                <input type="date" id="event-date" class="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-purple-600 focus:border-purple-600 block w-full" value="${eventData.date || ''}">
                            </div>
                            <div>
                                <label for="event-time" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Time</label>
                                <input type="time" id="event-time" class="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-purple-600 focus:border-purple-600 block w-full" value="${eventData.time || ''}">
                            </div>
                        </div>
                        
                        <div>
                            <label for="event-location" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Location</label>
                            <div class="relative">
                                <input type="text" id="event-location" class="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-purple-600 focus:border-purple-600 block w-full" placeholder="Search for a location or address" value="${eventData.location || ''}">
                                <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                                    <i class="fas fa-map-marker-alt text-gray-400"></i>
                                </div>
                            </div>
                            <div id="map-container" class="mt-3 h-48 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                                <span class="text-gray-500 dark:text-gray-400 text-sm">Enter a location to see the map</span>
                            </div>
                        </div>
                        
                        <div>
                            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Add Friends</label>
                            <div class="flex items-center mb-3">
                                <div class="relative flex-1 mr-2">
                                    <input type="text" id="friend-search" class="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm py-2 px-3 pr-10 focus:outline-none focus:ring-purple-600 focus:border-purple-600 block w-full" placeholder="Search friends...">
                                    <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                                        <i class="fas fa-search text-gray-400"></i>
                                    </div>
                                </div>
                                <button id="add-friend-btn" class="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md text-sm font-medium">
                                    Add
                                </button>
                            </div>
                            <div class="flex items-center flex-wrap gap-2" id="invited-friends-container">
                                <!-- Invited friends will be added here -->
                            </div>
                        </div>
                        
                        <div>
                            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Visibility</label>
                            <div class="grid grid-cols-3 gap-3">
                                <button class="visibility-btn py-2 px-3 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 flex items-center justify-center" data-visibility="public">
                                    <i class="fas fa-globe mr-2"></i> Public
                                </button>
                                <button class="visibility-btn py-2 px-3 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 flex items-center justify-center" data-visibility="friends">
                                    <i class="fas fa-user-friends mr-2"></i> Friends
                                </button>
                                <button class="visibility-btn py-2 px-3 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 flex items-center justify-center" data-visibility="private">
                                    <i class="fas fa-lock mr-2"></i> Private
                                </button>
                            </div>
                        </div>
                        
                        <div class="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                            <button id="cancel-event-btn" class="bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-md text-sm font-medium">
                                Cancel
                            </button>
                            <button id="save-event-btn" class="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md text-sm font-medium">
                                ${isEditing ? 'Save Changes' : 'Create Event'}
                            </button>
                        </div>
                    </div>
                </div>
                
                <div class="border-l border-gray-200 dark:border-gray-700 pl-6 hidden md:block">
                    <h2 class="text-lg font-semibold text-gray-800 dark:text-white mb-4">Preview</h2>
                    <div class="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                        <div class="mb-4">
                            <div class="h-32 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg"></div>
                        </div>
                        <h3 class="font-semibold text-gray-800 dark:text-white mb-1" id="preview-title">${eventData.title || 'Enter a title to see preview'}</h3>
                        <p class="text-sm text-gray-600 dark:text-gray-300 mb-2" id="preview-date-time">
                            <i class="far fa-clock mr-1"></i> ${formatDateTime(eventData.date, eventData.time) || 'Select date and time'}
                        </p>
                        <p class="text-sm text-gray-600 dark:text-gray-300 mb-3" id="preview-location">
                            <i class="fas fa-map-marker-alt mr-1"></i> ${eventData.location || 'No location set'}
                        </p>
                        <div class="flex items-center">
                            <div class="flex -space-x-2">
                                <div class="w-8 h-8 rounded-full border-2 border-white dark:border-gray-800 bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300 text-xs font-medium flex items-center justify-center">
                                    <i class="fas fa-user"></i>
                                </div>
                            </div>
                            <div class="ml-2 text-xs text-gray-500 dark:text-gray-400">
                                You're hosting
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Initialize event handlers
    initEventFormHandlers(isEditing, eventData);
}

function initEventFormHandlers(isEditing, eventData) {
    // Set visibility button based on event data
    if (isEditing && eventData.visibility) {
        const visibilityButtons = document.querySelectorAll('.visibility-btn');
        visibilityButtons.forEach(btn => {
            if (btn.dataset.visibility === eventData.visibility) {
                btn.classList.add('border-purple-500', 'bg-purple-50', 'dark:bg-purple-900', 'text-purple-700', 'dark:text-purple-300');
                btn.classList.remove('border-gray-300', 'dark:border-gray-600', 'bg-white', 'dark:bg-gray-800', 'text-gray-700', 'dark:text-gray-300');
            }
        });
    } else {
        // Default to "Friends" visibility
        const friendsBtn = document.querySelector('.visibility-btn[data-visibility="friends"]');
        if (friendsBtn) {
            friendsBtn.classList.add('border-purple-500', 'bg-purple-50', 'dark:bg-purple-900', 'text-purple-700', 'dark:text-purple-300');
            friendsBtn.classList.remove('border-gray-300', 'dark:border-gray-600', 'bg-white', 'dark:bg-gray-800', 'text-gray-700', 'dark:text-gray-300');
        }
    }
    
    // Add invited friends if editing
    if (isEditing && eventData.invitedFriends) {
        const invitedFriendsContainer = document.getElementById('invited-friends-container');
        eventData.invitedFriends.forEach(friend => {
            addFriendToContainer(friend, invitedFriendsContainer);
        });
    }
    
    // Add visibility button event listeners
    const visibilityButtons = document.querySelectorAll('.visibility-btn');
    visibilityButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all buttons
            visibilityButtons.forEach(b => {
                b.classList.remove('border-purple-500', 'bg-purple-50', 'dark:bg-purple-900', 'text-purple-700', 'dark:text-purple-300');
                b.classList.add('border-gray-300', 'dark:border-gray-600', 'bg-white', 'dark:bg-gray-800', 'text-gray-700', 'dark:text-gray-300');
            });
            
            // Add active class to clicked button
            btn.classList.add('border-purple-500', 'bg-purple-50', 'dark:bg-purple-900', 'text-purple-700', 'dark:text-purple-300');
            btn.classList.remove('border-gray-300', 'dark:border-gray-600', 'bg-white', 'dark:bg-gray-800', 'text-gray-700', 'dark:text-gray-300');
        });
    });
    
    // Add friend button functionality
    const addFriendBtn = document.getElementById('add-friend-btn');
    const friendSearch = document.getElementById('friend-search');
    const invitedFriendsContainer = document.getElementById('invited-friends-container');
    
    if (addFriendBtn && friendSearch && invitedFriendsContainer) {
        addFriendBtn.addEventListener('click', () => {
            const friendName = friendSearch.value.trim();
            if (friendName) {
                // In a real app, we'd search for the friend in our database
                // For now, we'll just create a mock friend object
                const friend = {
                    id: 'friend-' + Date.now(),
                    name: friendName,
                    avatar: `https://randomuser.me/api/portraits/${Math.random() > 0.5 ? 'women' : 'men'}/${Math.floor(Math.random() * 99)}.jpg`
                };
                
                addFriendToContainer(friend, invitedFriendsContainer);
                friendSearch.value = '';
            }
        });
    }
    
    // Preview updates
    const eventTitle = document.getElementById('event-title');
    const eventDate = document.getElementById('event-date');
    const eventTime = document.getElementById('event-time');
    const eventLocation = document.getElementById('event-location');
    const previewTitle = document.getElementById('preview-title');
    const previewDateTime = document.getElementById('preview-date-time');
    const previewLocation = document.getElementById('preview-location');
    
    if (eventTitle && previewTitle) {
        eventTitle.addEventListener('input', () => {
            previewTitle.textContent = eventTitle.value || 'Enter a title to see preview';
        });
    }
    
    if ((eventDate || eventTime) && previewDateTime) {
        const updateDateTime = () => {
            previewDateTime.innerHTML = `<i class="far fa-clock mr-1"></i> ${formatDateTime(eventDate.value, eventTime.value) || 'Select date and time'}`;
        };
        
        if (eventDate) eventDate.addEventListener('change', updateDateTime);
        if (eventTime) eventTime.addEventListener('change', updateDateTime);
    }
    
    if (eventLocation && previewLocation) {
        eventLocation.addEventListener('input', () => {
            previewLocation.innerHTML = `<i class="fas fa-map-marker-alt mr-1"></i> ${eventLocation.value || 'No location set'}`;
        });
    }
    
    // Save button functionality
    const saveEventBtn = document.getElementById('save-event-btn');
    if (saveEventBtn) {
        saveEventBtn.addEventListener('click', () => {
            // Validate form
            if (!validateEventForm()) {
                return;
            }
            
            // Collect form data
            const eventData = {
                title: eventTitle.value,
                description: document.getElementById('event-description').value,
                date: eventDate.value,
                time: eventTime.value,
                location: eventLocation.value,
                visibility: document.querySelector('.visibility-btn.border-purple-500').dataset.visibility,
                invitedFriends: Array.from(invitedFriendsContainer.querySelectorAll('.friend-tag')).map(tag => ({
                    id: tag.dataset.id,
                    name: tag.querySelector('.friend-name').textContent,
                    avatar: tag.querySelector('img').src
                }))
            };
            
            // In a real app, we would save this to our backend
            console.log('Saving event:', eventData);
            
            // Show success message and redirect
            alert(`Event ${isEditing ? 'updated' : 'created'} successfully!`);
            window.location.href = 'Events.html';
        });
    }
    
    // Cancel button functionality
    const cancelEventBtn = document.getElementById('cancel-event-btn');
    if (cancelEventBtn) {
        cancelEventBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to cancel? Any unsaved changes will be lost.')) {
                window.location.href = 'Events.html';
            }
        });
    }
}

function addFriendToContainer(friend, container) {
    const friendTag = document.createElement('div');
    friendTag.className = 'friend-tag flex items-center bg-gray-100 dark:bg-gray-700 rounded-full px-3 py-1';
    friendTag.dataset.id = friend.id;
    
    friendTag.innerHTML = `
        <img class="w-6 h-6 rounded-full mr-2" src="${friend.avatar}" alt="${friend.name}">
        <span class="text-sm text-gray-800 dark:text-gray-200 friend-name">${friend.name}</span>
        <button class="ml-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 remove-friend-btn">
            <i class="fas fa-times text-xs"></i>
        </button>
    `;
    
    container.appendChild(friendTag);
    
    // Add event listener to remove button
    const removeBtn = friendTag.querySelector('.remove-friend-btn');
    if (removeBtn) {
        removeBtn.addEventListener('click', () => {
            container.removeChild(friendTag);
        });
    }
}

function formatDateTime(date, time) {
    if (!date && !time) return '';
    
    let displayText = '';
    if (date) {
        const dateObj = new Date(date);
        const options = { weekday: 'short', month: 'short', day: 'numeric' };
        displayText += dateObj.toLocaleDateString('en-US', options);
    }
    
    if (time) {
        if (date) displayText += ' • ';
        const [hours, minutes] = time.split(':');
        const hour = parseInt(hours) > 12 ? parseInt(hours) - 12 : hours;
        const ampm = parseInt(hours) >= 12 ? 'PM' : 'AM';
        displayText += `${hour}:${minutes} ${ampm}`;
    }
    
    return displayText;
}

function validateEventForm() {
    const eventTitle = document.getElementById('event-title');
    const eventDate = document.getElementById('event-date');
    
    if (!eventTitle.value.trim()) {
        alert('Please enter an event title');
        eventTitle.focus();
        return false;
    }
    
    if (!eventDate.value) {
        alert('Please select a date for your event');
        eventDate.focus();
        return false;
    }
    
    return true;
}

function getEventById(eventId) {
    // In a real app, this would fetch from an API
    // Mock data for now
    const mockEvents = {
        'event1': {
            id: 'event1',
            title: 'Game Night Extravaganza',
            description: 'Join us for a night of board games, snacks, and fun! Bring your favorite game if you have one.',
            date: '2025-06-20',
            time: '19:30',
            location: 'Alex\'s Place',
            visibility: 'friends',
            invitedFriends: [
                { id: 'user1', name: 'Sarah', avatar: 'https://randomuser.me/api/portraits/women/11.jpg' },
                { id: 'user2', name: 'Michael', avatar: 'https://randomuser.me/api/portraits/men/32.jpg' },
                { id: 'user3', name: 'Emma', avatar: 'https://randomuser.me/api/portraits/women/22.jpg' }
            ]
        }
    };
    
    return mockEvents[eventId] || {};
}
