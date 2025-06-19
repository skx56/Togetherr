// Dashboard - Friend Activity Component
document.addEventListener('DOMContentLoaded', () => {
    const friendActivityContainer = document.getElementById('friend-activity-container');
    
    if (friendActivityContainer) {
        friendActivityContainer.innerHTML = `
            <div class="bg-white dark:bg-gray-800 shadow rounded-lg overflow-hidden">
                <div class="p-5 border-b border-gray-200 dark:border-gray-700">
                    <h2 class="text-lg font-semibold text-gray-800 dark:text-white flex items-center">
                        <i class="fas fa-user-friends mr-2 text-purple-600 dark:text-purple-400"></i>
                        Friend Activity
                    </h2>
                </div>
                <div class="divide-y divide-gray-200 dark:divide-gray-700" id="friend-activity-list">
                    <!-- Activity will be loaded here -->
                </div>
                <div class="p-5 border-t border-gray-200 dark:border-gray-700">
                    <h3 class="text-lg font-semibold text-gray-800 dark:text-white mb-4">Past Hangouts</h3>
                    <div class="grid grid-cols-2 gap-4" id="past-hangouts-list">
                        <!-- Past hangouts will be loaded here -->
                    </div>
                    <div class="mt-4 text-center">
                        <button class="text-sm text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-300" onclick="window.location.href = '/profile'">
                            View All Memories
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        // Load friend activity
        loadFriendActivity();
        
        // Load past hangouts
        loadPastHangouts();
    }
});

// Load friend activity data
function loadFriendActivity() {
    const friendActivityList = document.getElementById('friend-activity-list');
    
    if (friendActivityList) {
        // In a real app, this would fetch from an API
        const activities = [
            {
                id: 'activity1',
                user: {
                    id: 'user1',
                    name: 'Sarah',
                    avatar: 'https://randomuser.me/api/portraits/women/11.jpg'
                },
                action: 'created a new event',
                eventTitle: 'Hiking Trip',
                timestamp: '2 hours ago'
            },
            {
                id: 'activity2',
                user: {
                    id: 'user2',
                    name: 'Michael',
                    avatar: 'https://randomuser.me/api/portraits/men/32.jpg'
                },
                action: 'joined',
                eventTitle: 'Game Night Extravaganza',
                timestamp: '4 hours ago'
            },
            {
                id: 'activity3',
                user: {
                    id: 'user3',
                    name: 'Emma',
                    avatar: 'https://randomuser.me/api/portraits/women/22.jpg'
                },
                action: 'shared photos from',
                eventTitle: 'Birthday Party',
                timestamp: 'Yesterday'
            }
        ];
        
        // Render activities
        let activitiesHTML = '';
        
        activities.forEach(activity => {
            activitiesHTML += `
                <div class="p-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150">
                    <div class="flex items-start">
                        <img class="w-10 h-10 rounded-full mr-3" src="${activity.user.avatar}" alt="${activity.user.name}">
                        <div>
                            <p class="text-sm text-gray-800 dark:text-white">
                                <span class="font-medium">${activity.user.name}</span> ${activity.action} 
                                <a href="#" class="text-purple-600 dark:text-purple-400 hover:underline">${activity.eventTitle}</a>
                            </p>
                            <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">${activity.timestamp}</p>
                        </div>
                    </div>
                </div>
            `;
        });
        
        friendActivityList.innerHTML = activitiesHTML;
    }
}

// Load past hangouts data
function loadPastHangouts() {
    const pastHangoutsList = document.getElementById('past-hangouts-list');
    
    if (pastHangoutsList) {
        // In a real app, this would fetch from an API
        const pastHangouts = [
            {
                id: 'past1',
                title: 'Birthday Concert',
                date: 'May 20',
                image: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60'
            },
            {
                id: 'past2',
                title: 'Brewery Tour',
                date: 'May 14',
                image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60'
            },
            {
                id: 'past3',
                title: 'Game Night',
                date: 'Apr 30',
                image: 'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60'
            },
            {
                id: 'past4',
                title: 'Dinner Party',
                date: 'Apr 15',
                image: 'https://images.unsplash.com/photo-1532635241-17ec1b49afd3?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60'
            }
        ];
        
        // Render past hangouts
        let pastHangoutsHTML = '';
        
        pastHangouts.forEach(hangout => {
            pastHangoutsHTML += `
                <div class="relative group">
                    <img class="w-full h-24 object-cover rounded-md" src="${hangout.image}" alt="${hangout.title}">
                    <div class="absolute inset-0 bg-black bg-opacity-30 rounded-md opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span class="text-white text-sm font-medium">${hangout.title} • ${hangout.date}</span>
                    </div>
                </div>
            `;
        });
        
        pastHangoutsList.innerHTML = pastHangoutsHTML;
    }
}
