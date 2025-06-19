// Discover Events Component - Shows event cards for the Discover page
document.addEventListener('DOMContentLoaded', () => {
    const discoverEventsContainer = document.getElementById('discover-events-container');
    
    if (discoverEventsContainer) {
        discoverEventsContainer.innerHTML = `
            <div class="flex justify-between items-center mb-4">
                <h2 class="text-xl font-semibold text-gray-800 dark:text-white">Events Near You</h2>
                <div class="flex items-center">
                    <span class="text-sm text-gray-600 dark:text-gray-400 mr-3">View:</span>
                    <button class="view-toggle-btn bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 p-2 rounded-l-md border border-gray-300 dark:border-gray-600 hover:bg-gray-200 dark:hover:bg-gray-600 active" data-view="grid">
                        <i class="fas fa-th-large"></i>
                    </button>
                    <button class="view-toggle-btn bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 p-2 rounded-r-md border border-gray-300 dark:border-gray-600 border-l-0 hover:bg-gray-200 dark:hover:bg-gray-600" data-view="list">
                        <i class="fas fa-list"></i>
                    </button>
                </div>
            </div>
            
            <div id="events-grid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <!-- Event cards will be loaded here -->
            </div>
            
            <div id="events-list" class="space-y-4 hidden">
                <!-- Event list items will be loaded here -->
            </div>
            
            <div class="mt-8 text-center">
                <button id="load-more-btn" class="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
                    Load More
                </button>
            </div>
        `;
        
        // Load events
        loadDiscoverEvents();
        
        // Initialize view toggle buttons
        initViewToggle();
    }
});

// Load discover events data
function loadDiscoverEvents() {
    // In a real app, this would fetch from an API
    const events = [
        {
            id: 'event1',
            title: 'Summer Beach Party',
            date: 'Sat, Jun 21 • 2:00 PM',
            location: 'Sunset Beach',
            distance: '0.8 miles away',
            image: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
            attendees: 58,
            category: 'social',
            isPublic: true
        },
        {
            id: 'event2',
            title: 'Weekend Hiking Adventure',
            date: 'Sun, Jun 22 • 8:00 AM',
            location: 'Mountain Ridge Trails',
            distance: '12 miles away',
            image: 'https://images.unsplash.com/photo-1551632811-561732d1e306?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
            attendees: 24,
            category: 'outdoors',
            isPublic: true
        },
        {
            id: 'event3',
            title: 'Board Game Tournament',
            date: 'Fri, Jun 20 • 7:00 PM',
            location: 'The Game Haven',
            distance: '1.5 miles away',
            image: 'https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
            attendees: 32,
            category: 'games',
            isPublic: true
        },
        {
            id: 'event4',
            title: 'Food Truck Festival',
            date: 'Sat, Jun 21 • 12:00 PM',
            location: 'Downtown Plaza',
            distance: '2.3 miles away',
            image: 'https://images.unsplash.com/photo-1565123409695-7b5ef10a772c?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
            attendees: 146,
            category: 'food',
            isPublic: true
        },
        {
            id: 'event5',
            title: 'Outdoor Movie Night',
            date: 'Fri, Jun 20 • 8:30 PM',
            location: 'Central Park',
            distance: '3.1 miles away',
            image: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
            attendees: 89,
            category: 'movies',
            isPublic: true
        },
        {
            id: 'event6',
            title: 'Local Band Concert',
            date: 'Sat, Jun 21 • 9:00 PM',
            location: 'The Sound Lounge',
            distance: '4.7 miles away',
            image: 'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
            attendees: 75,
            category: 'music',
            isPublic: true
        }
    ];
    
    // Render events in grid view
    const eventsGrid = document.getElementById('events-grid');
    if (eventsGrid) {
        eventsGrid.innerHTML = '';
        
        events.forEach(event => {
            const eventCard = document.createElement('div');
            eventCard.className = 'event-card bg-white dark:bg-gray-800 rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow';
            eventCard.dataset.eventId = event.id;
            
            eventCard.innerHTML = `
                <div class="relative">
                    <img class="w-full h-48 object-cover" src="${event.image}" alt="${event.title}">
                    <div class="absolute top-3 right-3">
                        <span class="bg-black bg-opacity-60 text-white text-xs px-2 py-1 rounded-full">
                            ${event.distance}
                        </span>
                    </div>
                </div>
                <div class="p-4">
                    <h3 class="font-semibold text-gray-900 dark:text-white mb-1">${event.title}</h3>
                    <p class="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        <i class="far fa-calendar-alt mr-1"></i> ${event.date}
                    </p>
                    <p class="text-sm text-gray-600 dark:text-gray-400 mb-3">
                        <i class="fas fa-map-marker-alt mr-1"></i> ${event.location}
                    </p>
                    <div class="flex items-center justify-between">
                        <div class="flex items-center">
                            <div class="flex -space-x-2 mr-2">
                                <div class="w-7 h-7 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center text-xs font-semibold text-gray-800 dark:text-gray-200 border-2 border-white dark:border-gray-800">
                                    ${event.attendees}+
                                </div>
                            </div>
                            <span class="text-xs text-gray-500 dark:text-gray-400">going</span>
                        </div>
                        <button class="bg-purple-600 hover:bg-purple-700 text-white text-xs px-3 py-1 rounded-full">
                            Join
                        </button>
                    </div>
                </div>
            `;
            
            eventsGrid.appendChild(eventCard);
            
            // Add event listener
            eventCard.addEventListener('click', (e) => {
                // Don't trigger if the Join button was clicked
                if (e.target.tagName === 'BUTTON') {
                    e.stopPropagation();
                    alert(`Joined ${event.title}`);
                    return;
                }
                
                // View event details
                alert(`Viewing details for ${event.title}`);
            });
        });
    }
    
    // Render events in list view
    const eventsList = document.getElementById('events-list');
    if (eventsList) {
        eventsList.innerHTML = '';
        
        events.forEach(event => {
            const eventItem = document.createElement('div');
            eventItem.className = 'event-list-item bg-white dark:bg-gray-800 rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow';
            eventItem.dataset.eventId = event.id;
            
            eventItem.innerHTML = `
                <div class="flex flex-col sm:flex-row">
                    <div class="sm:w-48 h-32 sm:h-auto">
                        <img class="w-full h-full object-cover" src="${event.image}" alt="${event.title}">
                    </div>
                    <div class="p-4 flex-1">
                        <div class="flex justify-between">
                            <div>
                                <h3 class="font-semibold text-gray-900 dark:text-white mb-1">${event.title}</h3>
                                <p class="text-sm text-gray-600 dark:text-gray-400 mb-1">
                                    <i class="far fa-calendar-alt mr-1"></i> ${event.date}
                                </p>
                                <p class="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                    <i class="fas fa-map-marker-alt mr-1"></i> ${event.location} <span class="text-xs ml-1">(${event.distance})</span>
                                </p>
                            </div>
                            <div class="text-right hidden sm:block">
                                <button class="bg-purple-600 hover:bg-purple-700 text-white text-sm px-4 py-2 rounded-md">
                                    Join
                                </button>
                            </div>
                        </div>
                        <div class="flex items-center justify-between mt-2">
                            <div class="flex items-center">
                                <div class="flex -space-x-2 mr-2">
                                    <div class="w-7 h-7 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center text-xs font-semibold text-gray-800 dark:text-gray-200 border-2 border-white dark:border-gray-800">
                                        ${event.attendees}+
                                    </div>
                                </div>
                                <span class="text-xs text-gray-500 dark:text-gray-400">going</span>
                            </div>
                            <div class="sm:hidden">
                                <button class="bg-purple-600 hover:bg-purple-700 text-white text-xs px-3 py-1 rounded-full">
                                    Join
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            eventsList.appendChild(eventItem);
            
            // Add event listener
            eventItem.addEventListener('click', (e) => {
                // Don't trigger if the Join button was clicked
                if (e.target.tagName === 'BUTTON') {
                    e.stopPropagation();
                    alert(`Joined ${event.title}`);
                    return;
                }
                
                // View event details
                alert(`Viewing details for ${event.title}`);
            });
        });
    }
    
    // Initialize load more button
    const loadMoreBtn = document.getElementById('load-more-btn');
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', () => {
            // In a real app, this would load more events
            alert('Loading more events...');
            
            // For demo purposes, we'll just disable the button
            loadMoreBtn.disabled = true;
            loadMoreBtn.textContent = 'No More Events';
            loadMoreBtn.classList.add('opacity-50', 'cursor-not-allowed');
        });
    }
}

// Initialize view toggle functionality
function initViewToggle() {
    const viewToggleBtns = document.querySelectorAll('.view-toggle-btn');
    const eventsGrid = document.getElementById('events-grid');
    const eventsList = document.getElementById('events-list');
    
    if (viewToggleBtns.length && eventsGrid && eventsList) {
        viewToggleBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // Don't do anything if already active
                if (btn.classList.contains('active')) return;
                
                // Remove active class from all buttons
                viewToggleBtns.forEach(b => {
                    b.classList.remove('active', 'bg-gray-200', 'dark:bg-gray-600');
                    b.classList.add('bg-gray-100', 'dark:bg-gray-700');
                });
                
                // Add active class to clicked button
                btn.classList.add('active', 'bg-gray-200', 'dark:bg-gray-600');
                btn.classList.remove('bg-gray-100', 'dark:bg-gray-700');
                
                // Show/hide views
                const view = btn.dataset.view;
                
                if (view === 'grid') {
                    eventsGrid.classList.remove('hidden');
                    eventsList.classList.add('hidden');
                } else {
                    eventsGrid.classList.add('hidden');
                    eventsList.classList.remove('hidden');
                }
            });
        });
    }
}
