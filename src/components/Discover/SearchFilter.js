// Search and Filter Component for Discover page
document.addEventListener('DOMContentLoaded', () => {
    const searchFilterContainer = document.getElementById('search-filter-container');
    
    if (searchFilterContainer) {
        searchFilterContainer.innerHTML = `
            <div class="flex flex-col sm:flex-row items-stretch sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
                <div class="relative flex-grow">
                    <input type="text" placeholder="Search events, activities, locations..." class="w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm py-2 px-3 pr-10 focus:outline-none focus:ring-purple-600 focus:border-purple-600 text-sm">
                    <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <i class="fas fa-search text-gray-400"></i>
                    </div>
                </div>
                
                <div class="flex items-center space-x-2">
                    <button class="filter-btn bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 flex items-center">
                        <i class="fas fa-sliders-h mr-2"></i>
                        Filters
                    </button>
                    
                    <button class="sort-btn bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 flex items-center">
                        <i class="fas fa-sort mr-2"></i>
                        Sort
                    </button>
                    
                    <button class="map-btn bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 flex items-center sm:hidden">
                        <i class="fas fa-map-marked-alt mr-2"></i>
                        Map
                    </button>
                </div>
            </div>
            
            <!-- Filter Panel (hidden by default) -->
            <div id="filter-panel" class="mt-4 p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm hidden">
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Event Type</label>
                        <div class="space-y-2">
                            <div class="flex items-center">
                                <input type="checkbox" id="type-social" class="h-4 w-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500">
                                <label for="type-social" class="ml-2 text-sm text-gray-700 dark:text-gray-300">Social Gatherings</label>
                            </div>
                            <div class="flex items-center">
                                <input type="checkbox" id="type-sports" class="h-4 w-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500">
                                <label for="type-sports" class="ml-2 text-sm text-gray-700 dark:text-gray-300">Sports & Activities</label>
                            </div>
                            <div class="flex items-center">
                                <input type="checkbox" id="type-entertainment" class="h-4 w-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500">
                                <label for="type-entertainment" class="ml-2 text-sm text-gray-700 dark:text-gray-300">Entertainment</label>
                            </div>
                            <div class="flex items-center">
                                <input type="checkbox" id="type-food" class="h-4 w-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500">
                                <label for="type-food" class="ml-2 text-sm text-gray-700 dark:text-gray-300">Food & Drinks</label>
                            </div>
                        </div>
                    </div>
                    
                    <div>
                        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Date</label>
                        <div class="space-y-2">
                            <div class="flex items-center">
                                <input type="radio" name="date-filter" id="date-any" class="h-4 w-4 text-purple-600 border-gray-300 focus:ring-purple-500">
                                <label for="date-any" class="ml-2 text-sm text-gray-700 dark:text-gray-300">Any time</label>
                            </div>
                            <div class="flex items-center">
                                <input type="radio" name="date-filter" id="date-today" class="h-4 w-4 text-purple-600 border-gray-300 focus:ring-purple-500">
                                <label for="date-today" class="ml-2 text-sm text-gray-700 dark:text-gray-300">Today</label>
                            </div>
                            <div class="flex items-center">
                                <input type="radio" name="date-filter" id="date-tomorrow" class="h-4 w-4 text-purple-600 border-gray-300 focus:ring-purple-500">
                                <label for="date-tomorrow" class="ml-2 text-sm text-gray-700 dark:text-gray-300">Tomorrow</label>
                            </div>
                            <div class="flex items-center">
                                <input type="radio" name="date-filter" id="date-weekend" class="h-4 w-4 text-purple-600 border-gray-300 focus:ring-purple-500">
                                <label for="date-weekend" class="ml-2 text-sm text-gray-700 dark:text-gray-300">This weekend</label>
                            </div>
                        </div>
                    </div>
                    
                    <div>
                        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Distance</label>
                        <div class="space-y-4">
                            <div>
                                <input type="range" id="distance-slider" min="1" max="50" value="10" class="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer">
                                <div class="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
                                    <span>1 mile</span>
                                    <span id="distance-value">10 miles</span>
                                    <span>50 miles</span>
                                </div>
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Location</label>
                                <div class="relative">
                                    <input type="text" placeholder="Current location" class="w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm py-2 px-3 pr-10 focus:outline-none focus:ring-purple-600 focus:border-purple-600 text-sm">
                                    <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                                        <i class="fas fa-map-marker-alt text-gray-400"></i>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="mt-4 flex justify-end space-x-3">
                    <button id="clear-filters-btn" class="bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-md text-sm font-medium">
                        Clear All
                    </button>
                    <button id="apply-filters-btn" class="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md text-sm font-medium">
                        Apply Filters
                    </button>
                </div>
            </div>
            
            <!-- Sort Panel (hidden by default) -->
            <div id="sort-panel" class="mt-4 p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm hidden">
                <div class="space-y-2">
                    <div class="flex items-center">
                        <input type="radio" name="sort-option" id="sort-recommended" class="h-4 w-4 text-purple-600 border-gray-300 focus:ring-purple-500" checked>
                        <label for="sort-recommended" class="ml-2 text-sm text-gray-700 dark:text-gray-300">Recommended</label>
                    </div>
                    <div class="flex items-center">
                        <input type="radio" name="sort-option" id="sort-date" class="h-4 w-4 text-purple-600 border-gray-300 focus:ring-purple-500">
                        <label for="sort-date" class="ml-2 text-sm text-gray-700 dark:text-gray-300">Date (soonest first)</label>
                    </div>
                    <div class="flex items-center">
                        <input type="radio" name="sort-option" id="sort-distance" class="h-4 w-4 text-purple-600 border-gray-300 focus:ring-purple-500">
                        <label for="sort-distance" class="ml-2 text-sm text-gray-700 dark:text-gray-300">Distance (closest first)</label>
                    </div>
                    <div class="flex items-center">
                        <input type="radio" name="sort-option" id="sort-popularity" class="h-4 w-4 text-purple-600 border-gray-300 focus:ring-purple-500">
                        <label for="sort-popularity" class="ml-2 text-sm text-gray-700 dark:text-gray-300">Popularity</label>
                    </div>
                </div>
                
                <div class="mt-4 flex justify-end">
                    <button id="apply-sort-btn" class="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md text-sm font-medium">
                        Apply
                    </button>
                </div>
            </div>
        `;
        
        // Initialize event listeners
        initFilterSortPanels();
    }
});

function initFilterSortPanels() {
    // Filter button toggle
    const filterBtn = document.querySelector('.filter-btn');
    const filterPanel = document.getElementById('filter-panel');
    
    if (filterBtn && filterPanel) {
        filterBtn.addEventListener('click', () => {
            // Hide sort panel if open
            const sortPanel = document.getElementById('sort-panel');
            if (sortPanel && !sortPanel.classList.contains('hidden')) {
                sortPanel.classList.add('hidden');
            }
            
            // Toggle filter panel
            filterPanel.classList.toggle('hidden');
        });
    }
    
    // Sort button toggle
    const sortBtn = document.querySelector('.sort-btn');
    const sortPanel = document.getElementById('sort-panel');
    
    if (sortBtn && sortPanel) {
        sortBtn.addEventListener('click', () => {
            // Hide filter panel if open
            if (filterPanel && !filterPanel.classList.contains('hidden')) {
                filterPanel.classList.add('hidden');
            }
            
            // Toggle sort panel
            sortPanel.classList.toggle('hidden');
        });
    }
    
    // Distance slider
    const distanceSlider = document.getElementById('distance-slider');
    const distanceValue = document.getElementById('distance-value');
    
    if (distanceSlider && distanceValue) {
        distanceSlider.addEventListener('input', () => {
            distanceValue.textContent = `${distanceSlider.value} miles`;
        });
    }
    
    // Apply filter button
    const applyFiltersBtn = document.getElementById('apply-filters-btn');
    
    if (applyFiltersBtn) {
        applyFiltersBtn.addEventListener('click', () => {
            // In a real app, this would apply the filters
            filterPanel.classList.add('hidden');
            
            // Mock filter applied notification
            alert('Filters applied');
        });
    }
    
    // Clear filter button
    const clearFiltersBtn = document.getElementById('clear-filters-btn');
    
    if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', () => {
            // Clear all checkboxes and radio buttons
            document.querySelectorAll('#filter-panel input[type="checkbox"]').forEach(checkbox => {
                checkbox.checked = false;
            });
            
            document.querySelectorAll('#filter-panel input[type="radio"]').forEach(radio => {
                radio.checked = false;
            });
            
            // Reset distance slider
            if (distanceSlider && distanceValue) {
                distanceSlider.value = 10;
                distanceValue.textContent = '10 miles';
            }
            
            // In a real app, this would clear the filters
            alert('Filters cleared');
        });
    }
    
    // Apply sort button
    const applySortBtn = document.getElementById('apply-sort-btn');
    
    if (applySortBtn) {
        applySortBtn.addEventListener('click', () => {
            // In a real app, this would apply the sort
            sortPanel.classList.add('hidden');
            
            // Get selected sort option
            const selectedSort = document.querySelector('input[name="sort-option"]:checked');
            
            if (selectedSort) {
                alert(`Sorted by: ${selectedSort.id.replace('sort-', '')}`);
            }
        });
    }
    
    // Map button (on mobile)
    const mapBtn = document.querySelector('.map-btn');
    
    if (mapBtn) {
        mapBtn.addEventListener('click', () => {
            // In a real app, this would show a map view
            alert('Map view would be shown here');
        });
    }
    
    // Close panels when clicking outside
    document.addEventListener('click', (e) => {
        if (filterPanel && !filterPanel.classList.contains('hidden') && 
            !filterPanel.contains(e.target) && 
            !filterBtn.contains(e.target)) {
            filterPanel.classList.add('hidden');
        }
        
        if (sortPanel && !sortPanel.classList.contains('hidden') && 
            !sortPanel.contains(e.target) && 
            !sortBtn.contains(e.target)) {
            sortPanel.classList.add('hidden');
        }
    });
}
