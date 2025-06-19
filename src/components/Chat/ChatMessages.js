// Chat Messages Component
document.addEventListener('DOMContentLoaded', () => {
    const chatMessagesContainer = document.getElementById('chat-messages-container');
    
    if (chatMessagesContainer) {
        // Initialize with the first chat (Sarah Johnson)
        const initialContact = {
            id: 'chat1',
            type: 'individual',
            name: 'Sarah Johnson',
            avatar: 'https://randomuser.me/api/portraits/women/11.jpg',
            lastMessage: "Can't wait for game night!",
            time: '10:23 AM',
            unread: 2,
            online: true
        };
        
        loadChatMessages(initialContact);
    }
});

function loadChatMessages(contact) {
    const chatMessagesContainer = document.getElementById('chat-messages-container');
    
    if (!chatMessagesContainer) return;
    
    // Clear any existing unread messages
    contact.unread = 0;
    
    // Update the container with chat interface
    chatMessagesContainer.innerHTML = `
        <div class="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center">
            <div class="flex items-center flex-1">
                ${contact.type === 'individual' ? `
                    <div class="relative">
                        <img class="h-10 w-10 rounded-full" src="${contact.avatar}" alt="${contact.name}">
                        ${contact.online ? '<div class="absolute bottom-0 right-0 h-3 w-3 bg-green-400 rounded-full border-2 border-white dark:border-gray-800"></div>' : ''}
                    </div>
                    <div class="ml-3">
                        <h3 class="text-sm font-medium text-gray-900 dark:text-white">${contact.name}</h3>
                        <p class="text-xs text-gray-500 dark:text-gray-400">
                            ${contact.online ? 'Online' : 'Offline'}
                        </p>
                    </div>
                ` : `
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
                    <div class="ml-3">
                        <h3 class="text-sm font-medium text-gray-900 dark:text-white">${contact.name}</h3>
                        <p class="text-xs text-gray-500 dark:text-gray-400">
                            ${contact.participants.length} members
                        </p>
                    </div>
                `}
            </div>
            <div>
                <button class="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 p-2">
                    <i class="fas fa-phone"></i>
                </button>
                <button class="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 p-2">
                    <i class="fas fa-video"></i>
                </button>
                <button class="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 p-2">
                    <i class="fas fa-info-circle"></i>
                </button>
            </div>
        </div>
        <div class="flex-1 overflow-y-auto p-4" id="messages-list">
            <!-- Messages will be loaded here -->
        </div>
        <div class="p-4 border-t border-gray-200 dark:border-gray-700">
            <div class="flex items-center">
                <button class="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 p-2">
                    <i class="fas fa-paperclip"></i>
                </button>
                <div class="flex-1 mx-2">
                    <input type="text" placeholder="Type a message..." class="w-full bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-full shadow-sm py-2 px-4 focus:outline-none focus:ring-purple-600 focus:border-purple-600 text-sm" id="message-input">
                </div>
                <button class="bg-purple-600 hover:bg-purple-700 text-white rounded-full p-2 w-10 h-10 flex items-center justify-center" id="send-message-btn">
                    <i class="fas fa-paper-plane"></i>
                </button>
            </div>
        </div>
    `;
    
    // Load messages for this contact
    loadMessagesForContact(contact);
    
    // Set up message sending
    const messageInput = document.getElementById('message-input');
    const sendMessageBtn = document.getElementById('send-message-btn');
    
    if (messageInput && sendMessageBtn) {
        // Send on button click
        sendMessageBtn.addEventListener('click', () => {
            sendMessage(messageInput, contact);
        });
        
        // Send on Enter key
        messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                sendMessage(messageInput, contact);
            }
        });
        
        // Focus the input
        messageInput.focus();
    }
}

function loadMessagesForContact(contact) {
    const messagesList = document.getElementById('messages-list');
    
    if (!messagesList) return;
    
    // In a real app, this would fetch from an API
    const messages = getMessagesForContact(contact.id);
    
    messagesList.innerHTML = '';
    
    messages.forEach(message => {
        const messageEl = document.createElement('div');
        messageEl.className = `chat-message mb-4 ${message.sender === 'self' ? 'flex justify-end' : 'flex justify-start'}`;
        
        messageEl.innerHTML = `
            <div class="${message.sender === 'self' ? 'bg-purple-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white'} rounded-lg px-4 py-2 max-w-xs sm:max-w-md">
                ${message.sender !== 'self' && contact.type === 'group' && message.senderName ? 
                    `<div class="text-xs font-semibold mb-1 ${message.sender === 'self' ? '' : 'text-purple-500 dark:text-purple-400'}">${message.senderName}</div>` : 
                    ''}
                <p>${message.text}</p>
                <div class="text-right mt-1">
                    <span class="text-xs ${message.sender === 'self' ? 'text-purple-200' : 'text-gray-500 dark:text-gray-400'}">${message.time}</span>
                    ${message.sender === 'self' ? `
                        <span class="ml-1">
                            <i class="fas fa-check-double text-xs ${message.read ? 'text-blue-400' : 'text-purple-200'}"></i>
                        </span>
                    ` : ''}
                </div>
            </div>
        `;
        
        messagesList.appendChild(messageEl);
    });
    
    // Scroll to bottom
    messagesList.scrollTop = messagesList.scrollHeight;
}

function sendMessage(inputElement, contact) {
    const text = inputElement.value.trim();
    
    if (!text) return;
    
    const messagesList = document.getElementById('messages-list');
    
    if (!messagesList) return;
    
    // Create new message element
    const messageEl = document.createElement('div');
    messageEl.className = 'chat-message mb-4 flex justify-end';
    
    const now = new Date();
    const timeStr = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    messageEl.innerHTML = `
        <div class="bg-purple-600 text-white rounded-lg px-4 py-2 max-w-xs sm:max-w-md">
            <p>${text}</p>
            <div class="text-right mt-1">
                <span class="text-xs text-purple-200">${timeStr}</span>
                <span class="ml-1">
                    <i class="fas fa-check text-xs text-purple-200"></i>
                </span>
            </div>
        </div>
    `;
    
    messagesList.appendChild(messageEl);
    
    // Clear input
    inputElement.value = '';
    
    // Scroll to bottom
    messagesList.scrollTop = messagesList.scrollHeight;
    
    // In a real app, we would send this to our backend
    console.log(`Sending message to ${contact.name}: ${text}`);
    
    // Simulate a reply after a delay (for demo purposes)
    if (contact.id === 'chat1') {
        setTimeout(() => {
            const replyEl = document.createElement('div');
            replyEl.className = 'chat-message mb-4 flex justify-start';
            
            replyEl.innerHTML = `
                <div class="bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white rounded-lg px-4 py-2 max-w-xs sm:max-w-md">
                    <p>I'm excited too! Should I bring anything?</p>
                    <div class="text-right mt-1">
                        <span class="text-xs text-gray-500 dark:text-gray-400">${timeStr}</span>
                    </div>
                </div>
            `;
            
            messagesList.appendChild(replyEl);
            
            // Scroll to bottom
            messagesList.scrollTop = messagesList.scrollHeight;
        }, 1500);
    }
}

function getMessagesForContact(contactId) {
    // In a real app, this would fetch from an API
    // Mock data for now
    const mockMessages = {
        'chat1': [
            {
                id: 'm1',
                sender: 'other',
                text: "Hey! Are you ready for game night tomorrow?",
                time: '10:15 AM',
                read: true
            },
            {
                id: 'm2',
                sender: 'self',
                text: "Absolutely! I've been looking forward to it all week.",
                time: '10:18 AM',
                read: true
            },
            {
                id: 'm3',
                sender: 'other',
                text: "Great! I think we'll have about 7 people total.",
                time: '10:20 AM',
                read: true
            },
            {
                id: 'm4',
                sender: 'self',
                text: "Perfect size for the games I'm bringing. Should I pick up any snacks on the way?",
                time: '10:22 AM',
                read: true
            },
            {
                id: 'm5',
                sender: 'other',
                text: "Can't wait for game night!",
                time: '10:23 AM',
                read: false
            }
        ],
        'chat2': [
            {
                id: 'm1',
                sender: 'other',
                senderName: 'Michael',
                text: "Is everyone still on for Friday?",
                time: 'Yesterday, 3:30 PM',
                read: true
            },
            {
                id: 'm2',
                sender: 'other',
                senderName: 'Sarah',
                text: "I'll be there!",
                time: 'Yesterday, 3:32 PM',
                read: true
            },
            {
                id: 'm3',
                sender: 'self',
                text: "Count me in. Do we need to bring anything?",
                time: 'Yesterday, 3:35 PM',
                read: true
            },
            {
                id: 'm4',
                sender: 'other',
                senderName: 'Alex',
                text: "I'll bring the snacks",
                time: 'Yesterday, 4:15 PM',
                read: true
            }
        ],
        'chat3': [
            {
                id: 'm1',
                sender: 'self',
                text: "Hey Michael, are you joining game night tomorrow?",
                time: 'Yesterday, 11:45 AM',
                read: true
            },
            {
                id: 'm2',
                sender: 'other',
                text: "Yes, definitely! I might be a little late though, have a meeting that could run long.",
                time: 'Yesterday, 12:30 PM',
                read: true
            },
            {
                id: 'm3',
                sender: 'self',
                text: "No problem, we'll wait for you. It wouldn't be the same without you!",
                time: 'Yesterday, 12:35 PM',
                read: true
            },
            {
                id: 'm4',
                sender: 'other',
                text: "See you tomorrow!",
                time: 'Yesterday, 12:40 PM',
                read: true
            }
        ],
        'chat4': [
            {
                id: 'm1',
                sender: 'other',
                text: "Hey! Thanks for the invite to game night.",
                time: 'Monday, 9:15 AM',
                read: true
            },
            {
                id: 'm2',
                sender: 'self',
                text: "Of course! It'll be fun. We're starting around 7:30 PM.",
                time: 'Monday, 9:20 AM',
                read: true
            },
            {
                id: 'm3',
                sender: 'other',
                text: "Perfect. Should I bring anything?",
                time: 'Monday, 9:22 AM',
                read: true
            },
            {
                id: 'm4',
                sender: 'self',
                text: "Just yourself! We've got everything covered. If you have a favorite game, feel free to bring it though!",
                time: 'Monday, 9:25 AM',
                read: true
            },
            {
                id: 'm5',
                sender: 'other',
                text: "Thanks for the invite",
                time: 'Monday, 9:30 AM',
                read: true
            }
        ],
        'chat5': [
            {
                id: 'm1',
                sender: 'other',
                senderName: 'Emma',
                text: "Who's up for hiking this weekend? Weather forecast looks great!",
                time: 'Monday, 10:15 AM',
                read: true
            },
            {
                id: 'm2',
                sender: 'self',
                text: "I'm in! Which trail are we thinking?",
                time: 'Monday, 10:20 AM',
                read: true
            },
            {
                id: 'm3',
                sender: 'other',
                senderName: 'David',
                text: "I vote for Cedar Ridge. It's got that amazing viewpoint at the top.",
                time: 'Monday, 10:25 AM',
                read: true
            },
            {
                id: 'm4',
                sender: 'other',
                senderName: 'Emma',
                text: "Weather looks perfect!",
                time: 'Monday, 10:30 AM',
                read: true
            }
        ]
    };
    
    return mockMessages[contactId] || [];
}
