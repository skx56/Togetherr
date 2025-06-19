// Discover Categories Component - Shows category cards for the Discover page
document.addEventListener('DOMContentLoaded', () => {
    const discoverCategoriesContainer = document.getElementById('discover-categories-container');
    
    if (discoverCategoriesContainer) {
        discoverCategoriesContainer.innerHTML = `
            <h2 class="text-xl font-semibold text-gray-800 dark:text-white mb-4">Browse Categories</h2>
            <div class="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
                <div class="category-card bg-gradient-to-br from-pink-500 to-purple-600 rounded-lg p-4 text-white shadow-md cursor-pointer hover:shadow-lg transition-shadow">
                    <div class="flex flex-col items-center text-center">
                        <div class="text-3xl mb-2">
                            <i class="fas fa-glass-cheers"></i>
                        </div>
                        <span class="text-sm font-medium">Social</span>
                    </div>
                </div>
                
                <div class="category-card bg-gradient-to-br from-green-500 to-teal-600 rounded-lg p-4 text-white shadow-md cursor-pointer hover:shadow-lg transition-shadow">
                    <div class="flex flex-col items-center text-center">
                        <div class="text-3xl mb-2">
                            <i class="fas fa-hiking"></i>
                        </div>
                        <span class="text-sm font-medium">Outdoors</span>
                    </div>
                </div>
                
                <div class="category-card bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg p-4 text-white shadow-md cursor-pointer hover:shadow-lg transition-shadow">
                    <div class="flex flex-col items-center text-center">
                        <div class="text-3xl mb-2">
                            <i class="fas fa-gamepad"></i>
                        </div>
                        <span class="text-sm font-medium">Games</span>
                    </div>
                </div>
                
                <div class="category-card bg-gradient-to-br from-yellow-500 to-orange-600 rounded-lg p-4 text-white shadow-md cursor-pointer hover:shadow-lg transition-shadow">
                    <div class="flex flex-col items-center text-center">
                        <div class="text-3xl mb-2">
                            <i class="fas fa-utensils"></i>
                        </div>
                        <span class="text-sm font-medium">Food</span>
                    </div>
                </div>
                
                <div class="category-card bg-gradient-to-br from-red-500 to-pink-600 rounded-lg p-4 text-white shadow-md cursor-pointer hover:shadow-lg transition-shadow">
                    <div class="flex flex-col items-center text-center">
                        <div class="text-3xl mb-2">
                            <i class="fas fa-film"></i>
                        </div>
                        <span class="text-sm font-medium">Movies</span>
                    </div>
                </div>
                
                <div class="category-card bg-gradient-to-br from-purple-500 to-indigo-600 rounded-lg p-4 text-white shadow-md cursor-pointer hover:shadow-lg transition-shadow">
                    <div class="flex flex-col items-center text-center">
                        <div class="text-3xl mb-2">
                            <i class="fas fa-music"></i>
                        </div>
                        <span class="text-sm font-medium">Music</span>
                    </div>
                </div>
            </div>
        `;
        
        // Initialize event listeners
        initCategoryCards();
    }
});

function initCategoryCards() {
    const categoryCards = document.querySelectorAll('.category-card');
    
    categoryCards.forEach(card => {
        card.addEventListener('click', () => {
            const category = card.querySelector('span').textContent;
            
            // In a real app, this would filter events by category
            alert(`Showing ${category} events`);
        });
    });
}
