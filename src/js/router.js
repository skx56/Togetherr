// Router for SPA-like navigation
class Router {
    constructor() {
        this.routes = {};
        this.currentUrl = '';
        
        // Handle browser back/forward buttons
        window.addEventListener('popstate', () => {
            this.navigate(window.location.pathname, false);
        });
    }
    
    // Add a route
    addRoute(path, callback) {
        this.routes[path] = callback;
        return this;
    }
    
    // Navigate to a route
    navigate(path, addToHistory = true) {
        // Default to dashboard if path is root
        if (path === '/') {
            path = '/dashboard';
        }
        
        this.currentUrl = path;
        
        // Update browser history if needed
        if (addToHistory) {
            window.history.pushState({}, path, window.location.origin + path);
        }
        
        // Find matching route or use error handler
        const route = this.routes[path] || this.routes['/error'];
        
        // Execute route callback
        if (typeof route === 'function') {
            route();
        }
    }
    
    // Initialize router
    init() {
        // Get current path or default to dashboard
        let path = window.location.pathname;
        if (path === '/' || path === '/index.html') {
            path = '/dashboard';
        }
        
        // Navigate to initial route
        this.navigate(path, false);
        
        // Set up links for SPA navigation
        document.addEventListener('click', (event) => {
            // Find closest anchor tag
            const anchor = event.target.closest('a');
            
            // Check if it's an internal link with a valid href
            if (anchor && anchor.href && anchor.href.startsWith(window.location.origin) && 
                !anchor.getAttribute('target') && !anchor.hasAttribute('download')) {
                
                event.preventDefault();
                
                // Extract path from full URL
                const path = anchor.href.replace(window.location.origin, '');
                
                // Navigate to the path
                this.navigate(path);
            }
        });
    }
}

// Create and export router instance
const router = new Router();

// Export for use in other modules
if (typeof module !== 'undefined') {
    module.exports = { router };
}
