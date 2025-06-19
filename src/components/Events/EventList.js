// Events - Event List Component
document.addEventListener('DOMContentLoaded', () => {
    const eventListContainer = document.getElementById('event-list-container');
    
    if (eventListContainer) {
        // Initial setup with default view (upcoming)
        renderEventList('upcoming', 'Upcoming Events', 'Events you\'re invited to or attending');
        
        // Listen for event list update events
        document.addEventListener('updateEventList', function(event) {
            const { type, title, filterMessage } = event.detail;
            renderEventList(type, title, filterMessage);
        });
    }
});

// Render event list based on type
function renderEventList(type, title, filterMessage) {
    const eventListContainer = document.getElementById('event-list-container');
    
    if (eventListContainer) {
        // Fetch events based on type
        const events = getEventsByType(type);
        
        // Build event list HTML
        let eventListHTML = `
            <div class="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
                <div class="p-5 border-b border-gray-200 dark:border-gray-700">
                    <h2 class="text-xl font-semibold text-gray-800 dark:text-white">${title}</h2>
                    <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">${filterMessage}</p>
                </div>
                
                ${events.length > 0 ? 
                    `<div class="divide-y divide-gray-200 dark:divide-gray-700">
                        ${events.map(event => createEventCard(event)).join('')}
                    </div>` : 
                    `<div class="p-8 text-center">
                        <div class="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-700 mb-4">
                            <i class="fas fa-calendar text-gray-400 dark:text-gray-500 text-xl"></i>
                        </div>
                        <h3 class="text-lg font-medium text-gray-800 dark:text-white mb-2">No ${type} events found</h3>
                        <p class="text-gray-500 dark:text-gray-400 mb-4">
                            ${type === 'upcoming' ? 'You don\'t have any upcoming events. Create a new one!' :
                              type === 'hosting' ? 'You\'re not hosting any events yet. Create one to get started!' :
                              type === 'past' ? 'You haven\'t attended any events yet.' :
                              'You haven\'t saved any events for later.'}
                        </p>
                        ${type === 'upcoming' || type === 'hosting' ? 
                            `<button class="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md text-sm font-medium inline-flex items-center" id="new-event-btn">
                                <i class="fas fa-plus mr-2"></i> Create New Event
                            </button>` : ''}
                    </div>`
                }
            </div>
        `;
        
        // Set the HTML
        eventListContainer.innerHTML = eventListHTML;
        
        // Add event listeners to action buttons
        document.querySelectorAll('.event-action-btn').forEach(button => {
            button.addEventListener('click', function(e) {
                e.stopPropagation(); // Prevent triggering the card click
                const eventId = this.getAttribute('data-event-id');
                const action = this.getAttribute('data-action');
                
                handleEventAction(eventId, action);
            });
        });
        
        // Add event listeners to event cards
        document.querySelectorAll('.event-card').forEach(card => {
            card.addEventListener('click', function() {
                const eventId = this.getAttribute('data-event-id');
                viewEventDetails(eventId);
            });
        });
    }
}

// Create event card HTML
function createEventCard(event) {
    const statusBadge = event.status === 'confirmed' ? 
        `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
            <i class="fas fa-check-circle mr-1"></i> Confirmed
        </span>` : event.status === 'pending' ?
        `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
            <i class="fas fa-clock mr-1"></i> Pending
        </span>` :
        `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300">
            <i class="fas fa-calendar-check mr-1"></i> Completed
        </span>`;
    
    const participantImages = event.participants.slice(0, 4).map(participant => 
        `<img class="w-8 h-8 rounded-full border-2 border-white dark:border-gray-800" src="${participant.avatar}" alt="Participant">`
    ).join('');
    
    const extraParticipants = event.participants.length > 4 ? 
        `<div class="w-8 h-8 rounded-full border-2 border-white dark:border-gray-800 bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-xs font-medium text-gray-500 dark:text-gray-400">
            +${event.participants.length - 4}
        </div>` : '';
    
    return `
        <div class="p-5 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150 cursor-pointer event-card" data-event-id="${event.id}">
            <div class="flex justify-between">
                <div class="flex-1">
                    <div class="flex items-start">
                        <div class="flex-shrink-0 mr-4">
                            <div class="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-lg flex flex-col items-center justify-center text-purple-600 dark:text-purple-400">
                                <span class="text-xs font-semibold">${event.month}</span>
                                <span class="text-lg font-bold leading-none">${event.day}</span>
                            </div>
                        </div>
                        <div class="flex-1">
                            <h3 class="font-medium text-gray-800 dark:text-white">${event.title}</h3>
                            <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                <i class="far fa-clock mr-1"></i> ${event.time}
                            </p>
                            <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                <i class="fas fa-map-marker-alt mr-1"></i> ${event.location}
                            </p>
                            <div class="mt-2 flex flex-wrap gap-2">
                                ${statusBadge}
                                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                                    <i class="fas fa-users mr-1"></i> ${event.attendees} going
                                </span>
                                ${event.isHosting ? 
                                    `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
                                        <i class="fas fa-crown mr-1"></i> Hosting
                                    </span>` : ''
                                }
                            </div>
                        </div>
                    </div>
                    <div class="mt-3 flex -space-x-2">
                        ${participantImages}
                        ${extraParticipants}
                    </div>
                </div>
                <div class="ml-4 flex flex-col space-y-2">
                    <button class="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 event-action-btn" data-event-id="${event.id}" data-action="options">
                        <i class="fas fa-ellipsis-v"></i>
                    </button>
                    ${event.status === 'pending' ? 
                        `<button class="p-2 text-green-500 hover:text-green-600 dark:hover:text-green-400 rounded-full hover:bg-green-100 dark:hover:bg-green-900 event-action-btn" data-event-id="${event.id}" data-action="accept">
                            <i class="fas fa-check"></i>
                        </button>
                        <button class="p-2 text-red-500 hover:text-red-600 dark:hover:text-red-400 rounded-full hover:bg-red-100 dark:hover:bg-red-900 event-action-btn" data-event-id="${event.id}" data-action="decline">
                            <i class="fas fa-times"></i>
                        </button>` : ''
                    }
                </div>
            </div>
        </div>
    `;
}

// Get events by type
function getEventsByType(type) {
    // In a real app, this would fetch from an API
    const allEvents = [
        {
            id: 'event1',
            title: 'Game Night Extravaganza',
            date: 'Today, 7:30 PM - 11:00 PM',
            month: 'Jun',
            day: '17',
            time: '7:30 PM - 11:00 PM',
            location: 'Alex\'s Place',
            status: 'confirmed',
            attendees: 7,
            isHosting: false,
            type: 'upcoming',
            participants: [
                { id: 'user1', avatar: 'https://randomuser.me/api/portraits/women/11.jpg' },
                { id: 'user2', avatar: 'https://randomuser.me/api/portraits/men/32.jpg' },
                { id: 'user3', avatar: 'https://randomuser.me/api/portraits/women/22.jpg' },
                { id: 'user4', avatar: 'https://randomuser.me/api/portraits/men/46.jpg' },
                { id: 'user5', avatar: 'https://randomuser.me/api/portraits/women/33.jpg' }
            ]
        },
        {
            id: 'event2',
            title: 'Movie Marathon',
            date: 'Tomorrow, 4:00 PM - 10:00 PM',
            month: 'Jun',
            day: '18',
            time: '4:00 PM - 10:00 PM',
            location: 'Sarah\'s Apartment',
            status: 'pending',
            attendees: 5,
            isHosting: false,
            type: 'upcoming',
            participants: [
                { id: 'user2', avatar: 'https://randomuser.me/api/portraits/men/32.jpg' },
                { id: 'user3', avatar: 'https://randomuser.me/api/portraits/women/22.jpg' },
                { id: 'user6', avatar: 'https://randomuser.me/api/portraits/men/55.jpg' }
            ]
        },
        {
            id: 'event3',
            title: 'Beach Day',
            date: 'Saturday, 12:00 PM - 6:00 PM',
            month: 'Jun',
            day: '20',
            time: '12:00 PM - 6:00 PM',
            location: 'Sunny Beach',
            status: 'confirmed',
            attendees: 10,
            isHosting: true,
            type: 'upcoming',
            participants: [
                { id: 'user1', avatar: 'https://randomuser.me/api/portraits/women/11.jpg' },
                { id: 'user2', avatar: 'https://randomuser.me/api/portraits/men/32.jpg' },
                { id: 'user3', avatar: 'https://randomuser.me/api/portraits/women/22.jpg' },
                { id: 'user4', avatar: 'https://randomuser.me/api/portraits/men/46.jpg' }
            ]
        },
        {
            id: 'event4',
            title: 'Dinner Party',
            date: 'June 25, 7:00 PM - 11:00 PM',
            month: 'Jun',
            day: '25',
            time: '7:00 PM - 11:00 PM',
            location: 'Your Place',
            status: 'confirmed',
            attendees: 6,
            isHosting: true,
            type: 'hosting',
            participants: [
                { id: 'user1', avatar: 'https://randomuser.me/api/portraits/women/11.jpg' },
                { id: 'user2', avatar: 'https://randomuser.me/api/portraits/men/32.jpg' },
                { id: 'user5', avatar: 'https://randomuser.me/api/portraits/women/33.jpg' }
            ]
        },
        {
            id: 'event5',
            title: 'Birthday Concert',
            date: 'May 20, 8:00 PM - 11:30 PM',
            month: 'May',
            day: '20',
            time: '8:00 PM - 11:30 PM',
            location: 'Music Venue',
            status: 'completed',
            attendees: 8,
            isHosting: false,
            type: 'past',
            participants: [
                { id: 'user1', avatar: 'https://randomuser.me/api/portraits/women/11.jpg' },
                { id: 'user2', avatar: 'https://randomuser.me/api/portraits/men/32.jpg' },
                { id: 'user3', avatar: 'https://randomuser.me/api/portraits/women/22.jpg' },
                { id: 'user4', avatar: 'https://randomuser.me/api/portraits/men/46.jpg' },
                { id: 'user5', avatar: 'https://randomuser.me/api/portraits/women/33.jpg' }
            ]
        },
        {
            id: 'event6',
            title: 'Outdoor Festival',
            date: 'July 15, 2:00 PM - 10:00 PM',
            month: 'Jul',
            day: '15',
            time: '2:00 PM - 10:00 PM',
            location: 'City Park',
            status: 'confirmed',
            attendees: 15,
            isHosting: false,
            type: 'saved',
            participants: [
                { id: 'user1', avatar: 'https://randomuser.me/api/portraits/women/11.jpg' },
                { id: 'user2', avatar: 'https://randomuser.me/api/portraits/men/32.jpg' },
                { id: 'user6', avatar: 'https://randomuser.me/api/portraits/men/55.jpg' }
            ]
        }
    ];
    
    // Filter events by type
    let filteredEvents = [];
    
    if (type === 'upcoming') {
        filteredEvents = allEvents.filter(event => event.type === 'upcoming');
    } else if (type === 'hosting') {
        filteredEvents = allEvents.filter(event => event.isHosting && event.status !== 'completed');
    } else if (type === 'past') {
        filteredEvents = allEvents.filter(event => event.type === 'past' || event.status === 'completed');
    } else if (type === 'saved') {
        filteredEvents = allEvents.filter(event => event.type === 'saved');
    }
    
    return filteredEvents;
}

// Handle event actions
function handleEventAction(eventId, action) {
    console.log(`Action ${action} for event ${eventId}`);
    
    // In a real app, this would make API calls
    switch (action) {
        case 'accept':
            alert(`You've accepted the invitation to event ${eventId}`);
            break;
        case 'decline':
            alert(`You've declined the invitation to event ${eventId}`);
            break;
        case 'options':
            // Show options menu (not implemented in this demo)
            break;
    }
    
    // Refresh event list
    const activeTab = document.querySelector('.event-tab.active');
    if (activeTab) {
        showEventsByType(activeTab.getAttribute('data-tab'));
    }
}

// View event details
function viewEventDetails(eventId) {
    // In a real app, this would navigate to the event details page
    console.log(`View details for event ${eventId}`);
    alert(`Viewing details for event ${eventId}`);
}
