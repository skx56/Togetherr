// Main application file
document.addEventListener('DOMContentLoaded', () => {
    // Set up router
    router.addRoute('/dashboard', () => loadPage('Dashboard'))
          .addRoute('/events', () => loadPage('Events'))
          .addRoute('/friends', () => loadPage('Friends'))
          .addRoute('/chat', () => loadPage('Chat'))
          .addRoute('/discover', () => loadPage('Discover'))
          .addRoute('/profile', () => loadPage('Profile'))
          .addRoute('/create-event', () => loadPage('CreateEvent'))
          .addRoute('/login', () => loadPage('Login'))
          .addRoute('/register', () => loadPage('Register'))
          .addRoute('/error', () => {
              document.getElementById('app').innerHTML = `
                  <div class="flex flex-col items-center justify-center h-screen">
                      <h1 class="text-4xl font-bold text-gray-800 dark:text-white mb-4">404</h1>
                      <p class="text-xl text-gray-600 dark:text-gray-300 mb-6">Page not found</p>
                      <button onclick="router.navigate('/dashboard')" class="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md text-sm font-medium">
                          Go to Dashboard
                      </button>
                  </div>
              `;
          });
    
    // Initialize router
    router.init();
    
    // Set up authentication listener
    auth.onAuthChange((isAuthenticated, user) => {
        // Redirect to login if not authenticated and not already on login/register page
        if (!isAuthenticated && 
            !router.currentUrl.includes('/login') && 
            !router.currentUrl.includes('/register')) {
            router.navigate('/login');
        }
        
        // Update UI based on authentication state
        updateAuthUI(isAuthenticated, user);
    });
    
    // Global event listeners
    document.addEventListener('click', (event) => {
        // Handle sign out buttons
        if (event.target.id === 'sign-out' || event.target.id === 'mobile-sign-out') {
            auth.logout();
        }
        
        // Handle new event button
        if (event.target.id === 'new-event-btn' || 
            (event.target.parentElement && event.target.parentElement.id === 'new-event-btn')) {
            router.navigate('/create-event');
        }
        
        // Handle back to events button
        if (event.target.id === 'back-to-events' || 
            (event.target.parentElement && event.target.parentElement.id === 'back-to-events')) {
            router.navigate('/events');
        }
    });
});

// Load page content
async function loadPage(pageName) {
    try {
        // Check authentication
        if (!auth.getIsAuthenticated() && !['Login', 'Register'].includes(pageName)) {
            router.navigate('/login');
            return;
        }
        
        // Get app container
        const appElement = document.getElementById('app');
        
        // Show loading indicator
        appElement.innerHTML = `
            <div class="flex justify-center items-center h-screen">
                <div class="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-600"></div>
            </div>
        `;
        
        // Fetch page content
        let response;
        
        if (['Login', 'Register'].includes(pageName)) {
            response = await fetch(`/src/pages/Auth${pageName}.html`);
        } else {
            response = await fetch(`/src/pages/${pageName}.html`);
        }
        
        if (!response.ok) {
            throw new Error(`Failed to load page: ${response.status}`);
        }
        
        const html = await response.text();
        
        // Create a temporary element to parse the HTML
        const temp = document.createElement('div');
        temp.innerHTML = html;
        
        // Extract the body content
        const bodyContent = temp.querySelector('body').innerHTML;
        
        // Set the content
        appElement.innerHTML = bodyContent;
        
        // Initialize theme
        initTheme();
        
        // Initialize page-specific scripts
        initPage(pageName);
        
    } catch (error) {
        console.error('Error loading page:', error);
        
        // Show error message
        document.getElementById('app').innerHTML = `
            <div class="flex flex-col items-center justify-center h-screen">
                <h1 class="text-2xl font-bold text-gray-800 dark:text-white mb-4">Error Loading Page</h1>
                <p class="text-lg text-gray-600 dark:text-gray-300 mb-6">${error.message}</p>
                <button onclick="router.navigate('/dashboard')" class="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md text-sm font-medium">
                    Try Again
                </button>
            </div>
        `;
    }
}

// Initialize page-specific functionality
function initPage(pageName) {
    // Common initialization for all pages
    
    // Page-specific initialization
    switch (pageName) {
        case 'Dashboard':
            // Initialize dashboard components
            break;
        case 'Events':
            // Initialize events components
            break;
        case 'Friends':
            // Initialize friends components
            break;
        case 'Chat':
            // Initialize chat components
            break;
        case 'Discover':
            // Initialize discover components
            break;
        case 'Profile':
            // Initialize profile components
            break;
        case 'CreateEvent':
            // Initialize create event components
            break;
        case 'Login':
            // Initialize login form
            const loginForm = document.getElementById('login-form');
            if (loginForm) {
                loginForm.addEventListener('submit', handleLogin);
            }
            break;
        case 'Register':
            // Initialize register form
            const registerForm = document.getElementById('register-form');
            if (registerForm) {
                registerForm.addEventListener('submit', handleRegister);
            }
            break;
    }
}

// Handle login form submission
function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    // Show loading state
    const submitButton = document.querySelector('#login-form button[type="submit"]');
    const originalButtonText = submitButton.innerHTML;
    submitButton.innerHTML = `<i class="fas fa-circle-notch fa-spin mr-2"></i> Logging in...`;
    submitButton.disabled = true;
    
    // Attempt login
    auth.login(email, password)
        .then(() => {
            router.navigate('/dashboard');
        })
        .catch(error => {
            // Show error message
            const errorElement = document.getElementById('login-error');
            if (errorElement) {
                errorElement.textContent = error.message;
                errorElement.classList.remove('hidden');
            }
            
            // Reset button
            submitButton.innerHTML = originalButtonText;
            submitButton.disabled = false;
        });
}

// Handle register form submission
function handleRegister(event) {
    event.preventDefault();
    
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    // Show loading state
    const submitButton = document.querySelector('#register-form button[type="submit"]');
    const originalButtonText = submitButton.innerHTML;
    submitButton.innerHTML = `<i class="fas fa-circle-notch fa-spin mr-2"></i> Registering...`;
    submitButton.disabled = true;
    
    // Attempt registration
    auth.register(name, email, password)
        .then(() => {
            router.navigate('/dashboard');
        })
        .catch(error => {
            // Show error message
            const errorElement = document.getElementById('register-error');
            if (errorElement) {
                errorElement.textContent = error.message;
                errorElement.classList.remove('hidden');
            }
            
            // Reset button
            submitButton.innerHTML = originalButtonText;
            submitButton.disabled = false;
        });
}

// Update UI based on authentication state
function updateAuthUI(isAuthenticated, user) {
    // Update user info in navigation if authenticated
    if (isAuthenticated && user) {
        const userNameElements = document.querySelectorAll('.user-name');
        const userEmailElements = document.querySelectorAll('.user-email');
        const userAvatarElements = document.querySelectorAll('.user-avatar');
        
        userNameElements.forEach(element => {
            element.textContent = user.name;
        });
        
        userEmailElements.forEach(element => {
            element.textContent = user.email;
        });
        
        userAvatarElements.forEach(element => {
            element.src = user.avatar;
            element.alt = `${user.name}'s profile`;
        });
    }
}
