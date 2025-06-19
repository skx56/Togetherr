# HangSync - Your Hangout Planner

HangSync is a modern web application designed to simplify the process of planning and organizing social events with friends.

## Features

- **Event Management**: Create, edit, and manage your social events
- **Friends System**: Connect with friends and keep track of who's attending your events
- **Real-time Chat**: Communicate with friends individually or in event-specific group chats
- **Discover**: Find public events in your area or create your own
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Dark Mode Support**: Choose between light and dark theme based on your preference

## Project Structure

```
HangSync/
├── index.html                # Main entry point
├── src/                      # Source code
│   ├── components/           # UI components
│   │   ├── Chat/             # Chat functionality components
│   │   ├── Common/           # Shared UI components
│   │   ├── Dashboard/        # Dashboard components
│   │   ├── Discover/         # Discover section components
│   │   ├── Events/           # Event management components
│   │   ├── Friends/          # Friends system components
│   │   └── Profile/          # User profile components
│   ├── css/                  # Stylesheets
│   │   └── styles.css        # Main stylesheet
│   ├── data/                 # Mock data and data utilities
│   ├── images/               # Image assets
│   ├── js/                   # JavaScript modules
│   │   ├── app.js            # Main application logic
│   │   ├── auth.js           # Authentication functionality
│   │   ├── navigation.js     # Navigation handling
│   │   ├── router.js         # Client-side routing
│   │   └── theme.js          # Theme toggling functionality
│   ├── pages/                # Page templates
│   │   ├── Chat.html         # Chat page
│   │   ├── CreateEvent.html  # Create/Edit event page
│   │   ├── Dashboard.html    # Dashboard/Home page
│   │   ├── Discover.html     # Discover page
│   │   ├── Events.html       # Events management page
│   │   ├── Friends.html      # Friends page
│   │   └── Profile.html      # User profile page
│   └── utils/                # Utility functions
└── README.md                 # Project documentation
```

## Getting Started

1. Clone the repository
2. Open `index.html` in your browser
3. Explore the different sections of the application

## Technology Stack

- **HTML5**: Structure
- **CSS3/Tailwind CSS**: Styling
- **JavaScript**: Functionality
- **Font Awesome**: Icons
- **Google Fonts**: Typography

## Future Enhancements

- Backend integration for persistent data storage
- User authentication and account management
- Event notifications and reminders
- Location services for event planning
- Calendar integration

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is open source and available under the [MIT License](LICENSE).