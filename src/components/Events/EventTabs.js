// Events - Event Tabs Component
document.addEventListener('DOMContentLoaded', () => {
    const eventTabsContainer = document.getElementById('event-tabs-container');
    
    if (eventTabsContainer) {
        eventTabsContainer.innerHTML = `
            <div class="border-b border-gray-200 dark:border-gray-700 mb-5">
                <nav class="flex space-x-8" aria-label="Event Tabs">
                    <button class="py-4 px-1 border-b-2 border-purple-500 text-purple-600 dark:text-purple-400 font-medium text-sm event-tab active" data-tab="upcoming">
                        Upcoming
                    </button>
                    <button class="py-4 px-1 border-b-2 border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 font-medium text-sm event-tab" data-tab="hosting">
                        Hosting
                    </button>
                    <button class="py-4 px-1 border-b-2 border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 font-medium text-sm event-tab" data-tab="past">
                        Past
                    </button>
                    <button class="py-4 px-1 border-b-2 border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 font-medium text-sm event-tab" data-tab="saved">
                        Saved
                    </button>
                </nav>
            </div>
        `;
        
        // Add event listeners to tabs
        const eventTabs = document.querySelectorAll('.event-tab');
        eventTabs.forEach(tab => {
            tab.addEventListener('click', function() {
                // Update active tab styling
                eventTabs.forEach(t => {
                    t.classList.remove('border-purple-500', 'text-purple-600', 'dark:text-purple-400', 'active');
                    t.classList.add('border-transparent', 'text-gray-500', 'dark:text-gray-400');
                });
                
                this.classList.add('border-purple-500', 'text-purple-600', 'dark:text-purple-400', 'active');
                this.classList.remove('border-transparent', 'text-gray-500', 'dark:text-gray-400');
                
                // Show selected events
                showEventsByType(this.getAttribute('data-tab'));
            });
        });
    }
});

// Show events by type
function showEventsByType(type) {
    // Get event list container
    const eventListContainer = document.getElementById('event-list-container');
    
    if (eventListContainer) {
        // Update event list title and filter message
        let title = 'Upcoming Events';
        let filterMessage = '';
        
        switch (type) {
            case 'hosting':
                title = 'Events You\'re Hosting';
                filterMessage = 'You\'re hosting these events';
                break;
            case 'past':
                title = 'Past Events';
                filterMessage = 'Events you\'ve attended';
                break;
            case 'saved':
                title = 'Saved Events';
                filterMessage = 'Events you\'ve saved for later';
                break;
            default:
                title = 'Upcoming Events';
                filterMessage = 'Events you\'re invited to or attending';
        }
        
        // Trigger event list update
        const eventListUpdateEvent = new CustomEvent('updateEventList', {
            detail: { type, title, filterMessage }
        });
        
        document.dispatchEvent(eventListUpdateEvent);
    }
}
