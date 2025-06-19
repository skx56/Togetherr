// Dashboard - Upcoming Events Component
document.addEventListener('DOMContentLoaded', () => {
    const upcomingEventsContainer = document.getElementById('upcoming-events-container');
    
    if (upcomingEventsContainer) {
        upcomingEventsContainer.innerHTML = `
            <div class="bg-white dark:bg-gray-800 shadow rounded-lg overflow-hidden">
                <div class="p-5 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                    <h2 class="text-lg font-semibold text-gray-800 dark:text-white flex items-center">
                        <i class="fas fa-calendar-alt mr-2 text-purple-600 dark:text-purple-400"></i>
                        Upcoming Hangouts
                    </h2>
                    <button class="text-sm text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-300" onclick="window.location.href = '/events'">View All</button>
                </div>
                <div class="divide-y divide-gray-200 dark:divide-gray-700" id="upcoming-events-list">
                    <!-- Events will be loaded here -->
                </div>
            </div>
        `;
        
        // Load events
        loadUpcomingEvents();
    }
});

// Load upcoming events data
function loadUpcomingEvents() {
    const upcomingEventsList = document.getElementById('upcoming-events-list');
    
    if (upcomingEventsList) {
        // In a real app, this would fetch from an API
        const events = [
            {
                id: 'event1',
                title: 'Game Night Extravaganza',
                date: 'Today, 7:30 PM - 11:00 PM',
                location: 'Alex\'s Place',
                status: 'confirmed',
                attendees: 7,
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
                location: 'Sarah\'s Apartment',
                status: 'pending',
                attendees: 5,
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
                location: 'Sunny Beach',
                status: 'confirmed',
                attendees: 10,
                participants: [
                    { id: 'user1', avatar: 'https://randomuser.me/api/portraits/women/11.jpg' },
                    { id: 'user2', avatar: 'https://randomuser.me/api/portraits/men/32.jpg' },
                    { id: 'user3', avatar: 'https://randomuser.me/api/portraits/women/22.jpg' },
                    { id: 'user4', avatar: 'https://randomuser.me/api/portraits/men/46.jpg' }
                ]
            }
        ];
        
        // Render events
        let eventsHTML = '';
        
        events.forEach(event => {
            eventsHTML += `
                <div class="p-5 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150 event-card">
                    <div class="flex justify-between items-start">
                        <div>
                            <h3 class="font-medium text-gray-800 dark:text-white">${event.title}</h3>
                            <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                <i class="far fa-clock mr-1"></i> ${event.date}
                            </p>
                            <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                <i class="fas fa-map-marker-alt mr-1"></i> ${event.location}
                            </p>
                            <div class="mt-2 flex space-x-2">
                                ${event.status === 'confirmed' ? 
                                    `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                                        <i class="fas fa-check-circle mr-1"></i> Confirmed
                                    </span>` :
                                    `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
                                        <i class="fas fa-clock mr-1"></i> Pending
                                    </span>`
                                }
                                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                                    <i class="fas fa-users mr-1"></i> ${event.attendees} going
                                </span>
                            </div>
                        </div>
                        <div class="flex space-x-2">
                            <button class="p-1 text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-300 rounded-full hover:bg-purple-100 dark:hover:bg-purple-900" onclick="viewEventDetails('${event.id}')">
                                <i class="fas fa-ellipsis-v"></i>
                            </button>
                        </div>
                    </div>
                    <div class="mt-3 flex -space-x-2">
                        ${event.participants.slice(0, 4).map(participant => 
                            `<img class="w-8 h-8 rounded-full border-2 border-white dark:border-gray-800" src="${participant.avatar}" alt="Participant">`
                        ).join('')}
                        ${event.participants.length > 4 ? 
                            `<div class="w-8 h-8 rounded-full border-2 border-white dark:border-gray-800 bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-xs font-medium text-gray-500 dark:text-gray-400">
                                +${event.participants.length - 4}
                            </div>` : ''
                        }
                    </div>
                </div>
            `;
        });
        
        upcomingEventsList.innerHTML = eventsHTML;
    }
}

// View event details (placeholder for now)
function viewEventDetails(eventId) {
    console.log('View event details for:', eventId);
    // In a real app, this would navigate to the event details page
    window.location.href = `/events?id=${eventId}`;
}
