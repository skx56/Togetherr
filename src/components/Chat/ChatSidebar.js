// Chat Sidebar Component
document.addEventListener('DOMContentLoaded', () => {
    const chatSidebarContainer = document.getElementById('chat-sidebar-container');
    
    if (chatSidebarContainer) {
        loadChatSidebar(chatSidebarContainer);
    }
});

function loadChatSidebar(container) {
    container.innerHTML = `
        <div class="h-full flex flex-col">
            <div class="p-4 border-b border-gray-200 dark:border-gray-700">
                <div class="relative">
                    <input type="text" placeholder="Search conversations..." class="w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md shadow-sm py-2 px-3 pr-10 focus:outline-none focus:ring-purple-600 focus:border-purple-600 text-sm">
                    <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <i class="fas fa-search text-gray-400"></i>
                    </div>
                </div>
            </div>
            <div class="overflow-y-auto flex-1" id="chat-contact-list">
                <!-- Chat contacts will be loaded here -->
            </div>
        </div>
    `;
    
    // Load chat contacts
    loadChatContacts();
}

function loadChatContacts() {
    const chatContactList = document.getElementById('chat-contact-list');
    
    if (chatContactList) {
        // In a real app, this would fetch from an API
        const contacts = [
            {
                id: 'chat1',
                type: 'individual',
                name: 'Sarah Johnson',
                avatar: 'https://randomuser.me/api/portraits/women/11.jpg',
                lastMessage: "Can't wait for game night!",
                time: '10:23 AM',
                unread: 2,
                online: true
            },
            {
                id: 'chat2',
                type: 'group',
                name: 'Game Night Crew',
                avatar: '', // Groups don't have avatars
                participants: [
                    { id: 'user1', avatar: 'https://randomuser.me/api/portraits/women/11.jpg' },
                    { id: 'user2', avatar: 'https://randomuser.me/api/portraits/men/32.jpg' },
                    { id: 'user3', avatar: 'https://randomuser.me/api/portraits/women/22.jpg' }
                ],
                lastMessage: "Alex: I'll bring the snacks",
                time: 'Yesterday',
                unread: 0,
                online: false
            },
            {
                id: 'chat3',
                type: 'individual',
                name: 'Michael Chen',
                avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
                lastMessage: 'See you tomorrow!',
                time: 'Yesterday',
                unread: 0,
                online: false
            },
            {
                id: 'chat4',
                type: 'individual',
                name: 'Emma Rodriguez',
                avatar: 'https://randomuser.me/api/portraits/women/22.jpg',
                lastMessage: 'Thanks for the invite',
                time: 'Monday',
                unread: 0,
                online: true
            },
            {
                id: 'chat5',
                type: 'group',
                name: 'Weekend Hiking',
                avatar: '',
                participants: [
                    { id: 'user3', avatar: 'https://randomuser.me/api/portraits/women/22.jpg' },
                    { id: 'user4', avatar: 'https://randomuser.me/api/portraits/men/46.jpg' },
                    { id: 'user5', avatar: 'https://randomuser.me/api/portraits/women/33.jpg' }
                ],
                lastMessage: 'Emma: Weather looks perfect!',
                time: 'Monday',
                unread: 0,
                online: false
            }
        ];
        
        contacts.forEach(contact => {
            const contactElement = document.createElement('div');
            contactElement.className = `p-4 border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer ${contact.id === 'chat1' ? 'bg-gray-50 dark:bg-gray-700' : ''}`;
            contactElement.dataset.chatId = contact.id;
            
            if (contact.type === 'individual') {
                contactElement.innerHTML = `
                    <div class="flex items-center">
                        <div class="relative">
                            <img class="h-10 w-10 rounded-full" src="${contact.avatar}" alt="${contact.name}">
                            ${contact.online ? '<div class="absolute bottom-0 right-0 h-3 w-3 bg-green-400 rounded-full border-2 border-white dark:border-gray-800"></div>' : ''}
                        </div>
                        <div class="ml-3 flex-1">
                            <div class="flex justify-between items-center">
                                <h3 class="text-sm font-medium text-gray-900 dark:text-white">${contact.name}</h3>
                                <span class="text-xs text-gray-500 dark:text-gray-400">${contact.time}</span>
                            </div>
                            <div class="flex justify-between items-center">
                                <p class="text-xs text-gray-500 dark:text-gray-400 truncate pr-2">${contact.lastMessage}</p>
                                ${contact.unread > 0 ? `<span class="bg-purple-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">${contact.unread}</span>` : ''}
                            </div>
                        </div>
                    </div>
                `;
            } else {
                contactElement.innerHTML = `
                    <div class="flex items-center">
                        <div class="relative h-10 w-10">
                            <div class="flex -space-x-2 overflow-hidden">
                                ${contact.participants.slice(0, 2).map(participant => 
                                    `<img class="inline-block h-6 w-6 rounded-full ring-2 ring-white dark:ring-gray-800" src="${participant.avatar}" alt="">`
                                ).join('')}
                            </div>
                            <div class="absolute bottom-0 right-0 h-4 w-4 bg-purple-500 rounded-full flex items-center justify-center text-white text-xs font-bold border-2 border-white dark:border-gray-800">
                                ${contact.participants.length}
                            </div>
                        </div>
                        <div class="ml-3 flex-1">
                            <div class="flex justify-between items-center">
                                <h3 class="text-sm font-medium text-gray-900 dark:text-white">${contact.name}</h3>
                                <span class="text-xs text-gray-500 dark:text-gray-400">${contact.time}</span>
                            </div>
                            <div class="flex justify-between items-center">
                                <p class="text-xs text-gray-500 dark:text-gray-400 truncate pr-2">${contact.lastMessage}</p>
                                ${contact.unread > 0 ? `<span class="bg-purple-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">${contact.unread}</span>` : ''}
                            </div>
                        </div>
                    </div>
                `;
            }
            
            chatContactList.appendChild(contactElement);
            
            // Add event listener to select chat
            contactElement.addEventListener('click', () => {
                // Remove active class from all contacts
                document.querySelectorAll('#chat-contact-list > div').forEach(div => {
                    div.classList.remove('bg-gray-50', 'dark:bg-gray-700');
                });
                
                // Add active class to selected contact
                contactElement.classList.add('bg-gray-50', 'dark:bg-gray-700');
                
                // Load chat messages for selected contact
                loadChatMessagesForContact(contact);
            });
        });
    }
}

function loadChatMessagesForContact(contact) {
    // This function will be called from ChatMessages.js
    if (typeof loadChatMessages === 'function') {
        loadChatMessages(contact);
    } else {
        console.error('loadChatMessages function not found. Make sure ChatMessages.js is loaded properly.');
    }
}
