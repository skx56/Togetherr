// Authentication module
class Auth {
    constructor() {
        this.isAuthenticated = false;
        this.user = null;
        this.authChangeListeners = [];
        
        // Check for stored authentication on initialization
        this.checkStoredAuth();
    }
    
    // Check if there's a stored authentication
    checkStoredAuth() {
        const storedUser = localStorage.getItem('user');
        
        if (storedUser) {
            try {
                this.user = JSON.parse(storedUser);
                this.isAuthenticated = true;
                this.notifyAuthChange();
            } catch (error) {
                console.error('Error parsing stored user:', error);
                this.logout();
            }
        }
    }
    
    // Login user
    login(email, password) {
        return new Promise((resolve, reject) => {
            // This would be replaced with actual API call
            setTimeout(() => {
                // For demo purposes, accept any email/password
                if (email && password) {
                    // Create mock user data
                    this.user = {
                        id: 'user_' + Date.now(),
                        name: email.split('@')[0],
                        email: email,
                        avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
                        joinDate: new Date().toISOString()
                    };
                    
                    this.isAuthenticated = true;
                    
                    // Store user data
                    localStorage.setItem('user', JSON.stringify(this.user));
                    
                    // Notify about authentication change
                    this.notifyAuthChange();
                    
                    resolve(this.user);
                } else {
                    reject(new Error('Email and password are required'));
                }
            }, 800); // Simulate network delay
        });
    }
    
    // Register new user
    register(name, email, password) {
        return new Promise((resolve, reject) => {
            // This would be replaced with actual API call
            setTimeout(() => {
                if (name && email && password) {
                    // Create new user
                    this.user = {
                        id: 'user_' + Date.now(),
                        name: name,
                        email: email,
                        avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
                        joinDate: new Date().toISOString()
                    };
                    
                    this.isAuthenticated = true;
                    
                    // Store user data
                    localStorage.setItem('user', JSON.stringify(this.user));
                    
                    // Notify about authentication change
                    this.notifyAuthChange();
                    
                    resolve(this.user);
                } else {
                    reject(new Error('Name, email and password are required'));
                }
            }, 800); // Simulate network delay
        });
    }
    
    // Logout user
    logout() {
        this.user = null;
        this.isAuthenticated = false;
        
        // Remove stored user data
        localStorage.removeItem('user');
        
        // Notify about authentication change
        this.notifyAuthChange();
        
        // Redirect to login page
        if (typeof router !== 'undefined') {
            router.navigate('/login');
        }
    }
    
    // Get current user
    getCurrentUser() {
        return this.user;
    }
    
    // Check if user is authenticated
    getIsAuthenticated() {
        return this.isAuthenticated;
    }
    
    // Add authentication change listener
    onAuthChange(callback) {
        if (typeof callback === 'function') {
            this.authChangeListeners.push(callback);
            
            // Call immediately with current state
            callback(this.isAuthenticated, this.user);
        }
        
        // Return unsubscribe function
        return () => {
            this.authChangeListeners = this.authChangeListeners.filter(cb => cb !== callback);
        };
    }
    
    // Notify all listeners about authentication change
    notifyAuthChange() {
        this.authChangeListeners.forEach(callback => {
            callback(this.isAuthenticated, this.user);
        });
    }
}

// Create and export auth instance
const auth = new Auth();

// Export for use in other modules
if (typeof module !== 'undefined') {
    module.exports = { auth };
}
