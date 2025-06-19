// Theme toggle functionality
const initTheme = () => {
    const themeToggle = document.getElementById('theme-toggle');
    const html = document.documentElement;
    
    // Set initial theme based on user preference or system preference
    if (localStorage.getItem('theme') === 'dark' || 
        (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        html.classList.add('dark');
    } else {
        html.classList.remove('dark');
    }
    
    // Add event listener for theme toggle if element exists
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            html.classList.toggle('dark');
            localStorage.setItem('theme', html.classList.contains('dark') ? 'dark' : 'light');
        });
    }
};

// Initialize theme when DOM is loaded
document.addEventListener('DOMContentLoaded', initTheme);

// Export for use in other modules
if (typeof module !== 'undefined') {
    module.exports = { initTheme };
}
