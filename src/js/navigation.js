// Function to toggle mobile menu
function toggleMobileMenu() {
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileMenuIcon = document.getElementById('mobile-menu-icon');
    
    if (mobileMenu) {
        if (mobileMenu.classList.contains('hidden')) {
            mobileMenu.classList.remove('hidden');
            mobileMenuIcon.classList.remove('fa-bars');
            mobileMenuIcon.classList.add('fa-times');
        } else {
            mobileMenu.classList.add('hidden');
            mobileMenuIcon.classList.add('fa-bars');
            mobileMenuIcon.classList.remove('fa-times');
        }
    }
}

// Function to toggle user dropdown
function toggleDropdown(dropdownId) {
    const dropdown = document.getElementById(dropdownId);
    if (dropdown) {
        dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
    }
}

// Initialize navigation components
document.addEventListener('DOMContentLoaded', () => {
    // Load navigation into nav-container
    const navContainer = document.getElementById('nav-container');
    if (navContainer) {
        navContainer.innerHTML = `
            <!-- Navigation -->
            <nav class="bg-white dark:bg-gray-800 shadow-md sticky top-0 z-50">
                <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div class="flex justify-between h-16">
                        <div class="flex items-center">
                            <div class="flex-shrink-0 flex items-center">
                                <i class="fas fa-users text-purple-600 dark:text-purple-400 text-2xl mr-2"></i>
                                <span class="text-xl font-bold text-gray-800 dark:text-white">HangSync</span>
                            </div>
                            <div class="hidden sm:ml-6 sm:flex sm:space-x-8">
                                <a href="/dashboard" class="border-purple-500 text-gray-900 dark:text-white inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium nav-link" data-page="dashboard">Dashboard</a>
                                <a href="/events" class="border-transparent text-gray-500 dark:text-gray-300 hover:border-gray-300 hover:text-gray-700 dark:hover:text-gray-200 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium nav-link" data-page="events">Events</a>
                                <a href="/friends" class="border-transparent text-gray-500 dark:text-gray-300 hover:border-gray-300 hover:text-gray-700 dark:hover:text-gray-200 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium nav-link" data-page="friends">Friends</a>
                                <a href="/chat" class="border-transparent text-gray-500 dark:text-gray-300 hover:border-gray-300 hover:text-gray-700 dark:hover:text-gray-200 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium nav-link" data-page="chat">Chat</a>
                                <a href="/discover" class="border-transparent text-gray-500 dark:text-gray-300 hover:border-gray-300 hover:text-gray-700 dark:hover:text-gray-200 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium nav-link" data-page="discover">Discover</a>
                            </div>
                        </div>
                        <div class="hidden sm:ml-6 sm:flex sm:items-center">
                            <div class="flex items-center">
                                <button id="theme-toggle" type="button" class="text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-sm p-2.5 mr-2">
                                    <i class="fas fa-moon hidden dark:inline-block"></i>
                                    <i class="fas fa-sun dark:hidden"></i>
                                </button>
                                <button class="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md text-sm font-medium flex items-center" id="new-event-btn">
                                    <i class="fas fa-plus mr-2"></i> New Event
                                </button>
                            </div>
                            <div class="ml-3 relative">
                                <div>
                                    <button type="button" class="bg-gray-100 dark:bg-gray-700 rounded-full flex text-sm focus:outline-none" id="user-menu-button" onclick="toggleDropdown('user-dropdown')">
                                        <img class="h-8 w-8 rounded-full user-avatar" src="https://randomuser.me/api/portraits/women/44.jpg" alt="User profile">
                                    </button>
                                </div>
                                <div class="hidden origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg py-1 bg-white dark:bg-gray-800 ring-1 ring-black ring-opacity-5 focus:outline-none" id="user-dropdown" style="display: none;">
                                    <a href="/profile" class="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">Your Profile</a>
                                    <a href="#" class="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">Settings</a>
                                    <a href="#" class="block px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700" id="sign-out">Sign out</a>
                                </div>
                            </div>
                        </div>
                        <div class="-mr-2 flex items-center sm:hidden">
                            <button type="button" class="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-purple-500" onclick="toggleMobileMenu()">
                                <span class="sr-only">Open main menu</span>
                                <i class="fas fa-bars" id="mobile-menu-icon"></i>
                            </button>
                        </div>
                    </div>
                </div>
                <div class="hidden sm:hidden" id="mobile-menu">
                    <div class="pt-2 pb-3 space-y-1">
                        <a href="/dashboard" class="bg-purple-50 dark:bg-gray-700 border-purple-500 text-purple-700 dark:text-purple-300 block pl-3 pr-4 py-2 border-l-4 text-base font-medium nav-link" data-page="dashboard">Dashboard</a>
                        <a href="/events" class="border-transparent text-gray-500 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:border-gray-300 hover:text-gray-700 dark:hover:text-gray-200 block pl-3 pr-4 py-2 border-l-4 text-base font-medium nav-link" data-page="events">Events</a>
                        <a href="/friends" class="border-transparent text-gray-500 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:border-gray-300 hover:text-gray-700 dark:hover:text-gray-200 block pl-3 pr-4 py-2 border-l-4 text-base font-medium nav-link" data-page="friends">Friends</a>
                        <a href="/chat" class="border-transparent text-gray-500 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:border-gray-300 hover:text-gray-700 dark:hover:text-gray-200 block pl-3 pr-4 py-2 border-l-4 text-base font-medium nav-link" data-page="chat">Chat</a>
                        <a href="/discover" class="border-transparent text-gray-500 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:border-gray-300 hover:text-gray-700 dark:hover:text-gray-200 block pl-3 pr-4 py-2 border-l-4 text-base font-medium nav-link" data-page="discover">Discover</a>
                    </div>
                    <div class="pt-4 pb-3 border-t border-gray-200 dark:border-gray-700">
                        <div class="flex items-center px-4">
                            <div class="flex-shrink-0">
                                <img class="h-10 w-10 rounded-full user-avatar" src="https://randomuser.me/api/portraits/women/44.jpg" alt="User profile">
                            </div>
                            <div class="ml-3">
                                <div class="text-base font-medium text-gray-800 dark:text-white user-name">Jane Cooper</div>
                                <div class="text-sm font-medium text-gray-500 dark:text-gray-400 user-email">jane@example.com</div>
                            </div>
                        </div>
                        <div class="mt-3 space-y-1">
                            <a href="/profile" class="block px-4 py-2 text-base font-medium text-gray-500 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700">Your Profile</a>
                            <a href="#" class="block px-4 py-2 text-base font-medium text-gray-500 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700">Settings</a>
                            <a href="#" class="block px-4 py-2 text-base font-medium text-gray-500 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700" id="mobile-sign-out">Sign out</a>
                        </div>
                    </div>
                </div>
            </nav>
        `;
    }
    
    // Load mobile navigation into mobile-nav-container
    const mobileNavContainer = document.getElementById('mobile-nav-container');
    if (mobileNavContainer) {
        mobileNavContainer.innerHTML = `
            <!-- Bottom Mobile Navigation (visible only on mobile) -->
            <div class="sm:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 bottom-nav">
                <div class="flex justify-around">
                    <a href="/dashboard" class="py-3 px-4 flex flex-col items-center text-purple-600 dark:text-purple-400 nav-link" data-page="dashboard">
                        <i class="fas fa-home text-lg mb-1"></i>
                        <span class="text-xs">Home</span>
                    </a>
                    <a href="/events" class="py-3 px-4 flex flex-col items-center text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 nav-link" data-page="events">
                        <i class="fas fa-calendar-alt text-lg mb-1"></i>
                        <span class="text-xs">Events</span>
                    </a>
                    <a href="/friends" class="py-3 px-4 flex flex-col items-center text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 nav-link" data-page="friends">
                        <i class="fas fa-user-friends text-lg mb-1"></i>
                        <span class="text-xs">Friends</span>
                    </a>
                    <a href="/discover" class="py-3 px-4 flex flex-col items-center text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 nav-link" data-page="discover">
                        <i class="fas fa-compass text-lg mb-1"></i>
                        <span class="text-xs">Discover</span>
                    </a>
                </div>
            </div>
        `;
    }
    
    // Update active navigation link based on current page
    updateActiveNavLinks();
    
    // Close dropdowns when clicking outside
    document.addEventListener('click', (event) => {
        const userMenuButton = document.getElementById('user-menu-button');
        const userDropdown = document.getElementById('user-dropdown');
        
        if (userMenuButton && userDropdown && !userMenuButton.contains(event.target) && !userDropdown.contains(event.target)) {
            userDropdown.style.display = 'none';
        }
    });
});

// Update active navigation links based on current URL
function updateActiveNavLinks() {
    const currentPath = window.location.pathname;
    let currentPage = currentPath.split('/')[1] || 'dashboard';
    
    // Handle special cases
    if (currentPage === 'create-event') {
        currentPage = 'events';
    } else if (currentPage === 'profile') {
        currentPage = 'profile';
    } else if (currentPage === '') {
        currentPage = 'dashboard';
    }
    
    // Update desktop navigation
    const desktopNavLinks = document.querySelectorAll('.sm\\:flex a.nav-link');
    desktopNavLinks.forEach(link => {
        const linkPage = link.getAttribute('data-page');
        
        // Remove active classes from all links
        link.classList.remove('border-purple-500', 'text-gray-900', 'dark:text-white');
        link.classList.add('border-transparent', 'text-gray-500', 'dark:text-gray-300');
        
        // Add active classes to current page link
        if (linkPage === currentPage) {
            link.classList.add('border-purple-500', 'text-gray-900', 'dark:text-white');
            link.classList.remove('border-transparent', 'text-gray-500', 'dark:text-gray-300');
        }
    });
    
    // Update mobile menu navigation
    const mobileNavLinks = document.querySelectorAll('#mobile-menu a.nav-link');
    mobileNavLinks.forEach(link => {
        const linkPage = link.getAttribute('data-page');
        
        // Remove active classes from all links
        link.classList.remove('bg-purple-50', 'dark:bg-gray-700', 'border-purple-500', 'text-purple-700', 'dark:text-purple-300');
        link.classList.add('border-transparent', 'text-gray-500', 'dark:text-gray-300');
        
        // Add active classes to current page link
        if (linkPage === currentPage) {
            link.classList.add('bg-purple-50', 'dark:bg-gray-700', 'border-purple-500', 'text-purple-700', 'dark:text-purple-300');
            link.classList.remove('border-transparent', 'text-gray-500', 'dark:text-gray-300');
        }
    });
    
    // Update bottom mobile navigation
    const bottomNavLinks = document.querySelectorAll('.bottom-nav a.nav-link');
    bottomNavLinks.forEach(link => {
        const linkPage = link.getAttribute('data-page');
        
        // Remove active classes from all links
        link.classList.remove('text-purple-600', 'dark:text-purple-400');
        link.classList.add('text-gray-500', 'dark:text-gray-400');
        
        // Add active classes to current page link
        if (linkPage === currentPage) {
            link.classList.add('text-purple-600', 'dark:text-purple-400');
            link.classList.remove('text-gray-500', 'dark:text-gray-400');
        }
    });
}
