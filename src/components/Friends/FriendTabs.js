// Friends Tabs Component - Navigation tabs for the Friends page
document.addEventListener('DOMContentLoaded', () => {
    const friendTabsContainer = document.getElementById('friend-tabs-container');
    
    if (friendTabsContainer) {
        friendTabsContainer.innerHTML = `
            <div class="border-b border-gray-200 dark:border-gray-700 mb-5">
                <nav class="-mb-px flex space-x-8">
                    <button class="friend-tab whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm border-purple-500 text-purple-600 dark:text-purple-400" data-tab="all-friends">
                        All Friends
                    </button>
                    <button class="friend-tab whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300" data-tab="pending-requests">
                        Pending Requests
                        <span class="bg-red-500 text-white text-xs rounded-full px-2 py-0.5 ml-2">3</span>
                    </button>
                    <button class="friend-tab whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300" data-tab="suggested-friends">
                        Suggested
                    </button>
                </nav>
            </div>
        `;
        
        // Initialize event listeners for tabs
        initFriendTabs();
    }
});

function initFriendTabs() {
    const friendTabs = document.querySelectorAll('.friend-tab');
    const friendListContainer = document.getElementById('friend-list-container');
    
    if (!friendTabs.length || !friendListContainer) return;
    
    friendTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active class from all tabs
            friendTabs.forEach(t => {
                t.classList.remove('border-purple-500', 'text-purple-600', 'dark:text-purple-400');
                t.classList.add('border-transparent', 'text-gray-500', 'dark:text-gray-400', 'hover:text-gray-700', 'dark:hover:text-gray-300', 'hover:border-gray-300');
            });
            
            // Add active class to clicked tab
            tab.classList.add('border-purple-500', 'text-purple-600', 'dark:text-purple-400');
            tab.classList.remove('border-transparent', 'text-gray-500', 'dark:text-gray-400', 'hover:text-gray-700', 'dark:hover:text-gray-300', 'hover:border-gray-300');
            
            // Load friend list based on selected tab
            const tabId = tab.dataset.tab;
            
            switch (tabId) {
                case 'all-friends':
                    loadAllFriends();
                    break;
                case 'pending-requests':
                    loadPendingRequests();
                    break;
                case 'suggested-friends':
                    loadSuggestedFriends();
                    break;
                default:
                    loadAllFriends();
            }
        });
    });
    
    // Load all friends by default
    loadAllFriends();
}
