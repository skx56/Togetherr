// Friends List Component - Displays the list of friends based on selected tab
document.addEventListener('DOMContentLoaded', () => {
    // FriendTabs.js will call the appropriate load function
});

// Load all friends
function loadAllFriends() {
    const friendListContainer = document.getElementById('friend-list-container');
    
    if (!friendListContainer) return;
    
    // In a real app, this would fetch from an API
    const friends = [
        {
            id: 'friend1',
            name: 'Sarah Johnson',
            avatar: 'https://randomuser.me/api/portraits/women/11.jpg',
            status: 'online',
            mutualFriends: 8,
            lastActive: 'Active now'
        },
        {
            id: 'friend2',
            name: 'Michael Chen',
            avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
            status: 'offline',
            mutualFriends: 12,
            lastActive: 'Active 2h ago'
        },
        {
            id: 'friend3',
            name: 'Emma Rodriguez',
            avatar: 'https://randomuser.me/api/portraits/women/22.jpg',
            status: 'online',
            mutualFriends: 5,
            lastActive: 'Active now'
        },
        {
            id: 'friend4',
            name: 'David Kim',
            avatar: 'https://randomuser.me/api/portraits/men/46.jpg',
            status: 'offline',
            mutualFriends: 10,
            lastActive: 'Active yesterday'
        },
        {
            id: 'friend5',
            name: 'Alex Thompson',
            avatar: 'https://randomuser.me/api/portraits/men/33.jpg',
            status: 'offline',
            mutualFriends: 7,
            lastActive: 'Active 3d ago'
        },
        {
            id: 'friend6',
            name: 'Olivia Wilson',
            avatar: 'https://randomuser.me/api/portraits/women/33.jpg',
            status: 'online',
            mutualFriends: 9,
            lastActive: 'Active now'
        }
    ];
    
    renderFriendList(friendListContainer, friends, 'all');
}

// Load pending friend requests
function loadPendingRequests() {
    const friendListContainer = document.getElementById('friend-list-container');
    
    if (!friendListContainer) return;
    
    // In a real app, this would fetch from an API
    const pendingRequests = [
        {
            id: 'request1',
            name: 'James Wilson',
            avatar: 'https://randomuser.me/api/portraits/men/52.jpg',
            status: 'offline',
            mutualFriends: 3,
            requestTime: '2 days ago'
        },
        {
            id: 'request2',
            name: 'Sophia Lee',
            avatar: 'https://randomuser.me/api/portraits/women/56.jpg',
            status: 'online',
            mutualFriends: 6,
            requestTime: '1 week ago'
        },
        {
            id: 'request3',
            name: 'Marcus Johnson',
            avatar: 'https://randomuser.me/api/portraits/men/77.jpg',
            status: 'offline',
            mutualFriends: 1,
            requestTime: '3 hours ago'
        }
    ];
    
    renderFriendList(friendListContainer, pendingRequests, 'pending');
}

// Load suggested friends
function loadSuggestedFriends() {
    const friendListContainer = document.getElementById('friend-list-container');
    
    if (!friendListContainer) return;
    
    // In a real app, this would fetch from an API
    const suggestedFriends = [
        {
            id: 'suggested1',
            name: 'Ethan Davis',
            avatar: 'https://randomuser.me/api/portraits/men/66.jpg',
            status: 'online',
            mutualFriends: 7,
            suggestedReason: 'Mutual friends'
        },
        {
            id: 'suggested2',
            name: 'Madison Brown',
            avatar: 'https://randomuser.me/api/portraits/women/87.jpg',
            status: 'offline',
            mutualFriends: 4,
            suggestedReason: 'Mutual friends'
        },
        {
            id: 'suggested3',
            name: 'Noah Garcia',
            avatar: 'https://randomuser.me/api/portraits/men/92.jpg',
            status: 'online',
            mutualFriends: 9,
            suggestedReason: 'You may know each other'
        },
        {
            id: 'suggested4',
            name: 'Ava Martinez',
            avatar: 'https://randomuser.me/api/portraits/women/63.jpg',
            status: 'offline',
            mutualFriends: 2,
            suggestedReason: 'Attended the same event'
        }
    ];
    
    renderFriendList(friendListContainer, suggestedFriends, 'suggested');
}

// Render the friend list
function renderFriendList(container, items, type) {
    container.innerHTML = '';
    
    if (items.length === 0) {
        container.innerHTML = `
            <div class="text-center py-8">
                <div class="text-gray-500 dark:text-gray-400 mb-2">
                    <i class="fas fa-user-friends text-5xl"></i>
                </div>
                <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-1">No ${type === 'all' ? 'friends' : type === 'pending' ? 'pending requests' : 'suggestions'} found</h3>
                <p class="text-gray-500 dark:text-gray-400">
                    ${type === 'all' ? 'Start adding friends to see them here.' : type === 'pending' ? 'You have no pending friend requests.' : 'We\'ll show friend suggestions as you use the app more.'}
                </p>
            </div>
        `;
        return;
    }
    
    const list = document.createElement('div');
    list.className = 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4';
    
    items.forEach(item => {
        const card = document.createElement('div');
        card.className = 'bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden';
        
        let actionButtons = '';
        
        if (type === 'all') {
            actionButtons = `
                <div class="flex space-x-2">
                    <button class="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700" title="Message">
                        <i class="fas fa-comment"></i>
                    </button>
                    <button class="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700" title="Remove Friend">
                        <i class="fas fa-user-minus"></i>
                    </button>
                </div>
            `;
        } else if (type === 'pending') {
            actionButtons = `
                <div class="flex space-x-2">
                    <button class="bg-purple-600 hover:bg-purple-700 text-white px-3 py-1 rounded-md text-sm">
                        Accept
                    </button>
                    <button class="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 px-3 py-1 rounded-md text-sm">
                        Decline
                    </button>
                </div>
            `;
        } else if (type === 'suggested') {
            actionButtons = `
                <div class="flex space-x-2">
                    <button class="bg-purple-600 hover:bg-purple-700 text-white px-3 py-1 rounded-md text-sm">
                        Add Friend
                    </button>
                    <button class="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 px-3 py-1 rounded-md text-sm">
                        Remove
                    </button>
                </div>
            `;
        }
        
        card.innerHTML = `
            <div class="p-4">
                <div class="flex items-center justify-between">
                    <div class="flex items-center">
                        <div class="relative">
                            <img class="h-12 w-12 rounded-full" src="${item.avatar}" alt="${item.name}">
                            ${item.status === 'online' ? '<div class="absolute bottom-0 right-0 h-3 w-3 bg-green-400 rounded-full border-2 border-white dark:border-gray-800"></div>' : ''}
                        </div>
                        <div class="ml-3">
                            <h3 class="text-sm font-medium text-gray-900 dark:text-white">${item.name}</h3>
                            <p class="text-xs text-gray-500 dark:text-gray-400">
                                ${type === 'all' ? item.lastActive : type === 'pending' ? `Requested ${item.requestTime}` : item.suggestedReason}
                            </p>
                        </div>
                    </div>
                    ${actionButtons}
                </div>
                <div class="mt-4">
                    <p class="text-xs text-gray-500 dark:text-gray-400 flex items-center">
                        <i class="fas fa-user-friends mr-1"></i> ${item.mutualFriends} mutual friends
                    </p>
                </div>
                <div class="mt-2 flex -space-x-2 overflow-hidden">
                    ${Array(Math.min(item.mutualFriends, 3)).fill().map((_, i) => 
                        `<img class="inline-block h-6 w-6 rounded-full ring-2 ring-white dark:ring-gray-800" src="https://randomuser.me/api/portraits/${Math.random() > 0.5 ? 'women' : 'men'}/${Math.floor(Math.random() * 99)}.jpg" alt="">`
                    ).join('')}
                    ${item.mutualFriends > 3 ? `<span class="flex items-center justify-center w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-600 text-xs font-medium text-gray-800 dark:text-gray-300 ring-2 ring-white dark:ring-gray-800">+${item.mutualFriends - 3}</span>` : ''}
                </div>
            </div>
        `;
        
        // Add event listeners for action buttons
        card.querySelectorAll('button').forEach(button => {
            button.addEventListener('click', (e) => {
                e.stopPropagation();
                const action = button.textContent.trim();
                
                // In a real app, this would make an API call
                alert(`${action} ${item.name}`);
                
                // If removing, accepting, or declining, remove the card with animation
                if (action === 'Remove' || action === 'Decline' || action === 'Accept') {
                    card.style.opacity = '0';
                    card.style.transform = 'translateY(20px)';
                    card.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
                    
                    setTimeout(() => {
                        card.remove();
                        
                        // If no more items, show empty state
                        if (list.children.length === 0) {
                            renderFriendList(container, [], type);
                        }
                    }, 300);
                }
            });
        });
        
        list.appendChild(card);
    });
    
    container.appendChild(list);
}
