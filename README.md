# HangSync - Your Social Circle Hangout Planner

HangSync is a mobile application designed to simplify the process of planning casual hangouts with your friends and friends-of-friends (1st and 2nd-degree connections) through a visual graph-based interface.

## Features

- **Enhanced Social Graph Visualization**: Interactive graph view of your 1st and 2nd-degree connections with connection strength indicators
- **Advanced Connection Management**: Visualize connection strength and relationship patterns
- **Intuitive Search**: Quickly find connections in your network
- **Hangout Planning**: Create casual hangouts with your close social circle through a guided multi-step process
- **Connection Bridging**: Connect with friends-of-friends through mutual approvals
- **Activity Suggestions**: Specify what you'd like to do (walk, eat, movie, etc.)
- **Profile Management**: Customize your profile with photos and bio
- **Mobile Verification**: Secure phone number verification via OTP (demo via terminal)
- **Consent-Driven**: All connections and invites require mutual approval
- **Responsive Design**: Optimized for mobile devices
- **Dark Mode Support**: Choose between light and dark theme based on your preference

## Project Structure

```
HangSync/
├── app/                      # Mobile app source code
│   ├── components/           # UI components
│   │   ├── Auth/             # Authentication components (OTP, login)
│   │   ├── Common/           # Shared UI components
│   │   ├── ConnectionGraph/  # Graph visualization components
│   │   ├── Hangouts/         # Hangout planning components
│   │   ├── Notifications/    # Notification components
│   │   ├── Onboarding/       # First-time user experience
│   │   └── Profile/          # User profile components
│   ├── screens/              # App screens
│   │   ├── AuthScreen.js     # Authentication screen
│   │   ├── ConnectionsScreen.js # Social graph screen
│   │   ├── CreateHangoutScreen.js # Create hangout screen
│   │   ├── HomeScreen.js     # Home/dashboard screen
│   │   ├── OnboardingScreen.js # Onboarding screen
│   │   ├── ProfileScreen.js  # User profile screen
│   │   └── RequestsScreen.js # Approval requests screen
│   ├── navigation/           # Navigation configuration
│   ├── services/             # API and business logic
│   │   ├── auth/             # Authentication service
│   │   ├── connections/      # Connection management
│   │   ├── hangouts/         # Hangout management
│   │   └── user/             # User profile management
│   ├── utils/                # Utility functions
│   ├── assets/               # Images, fonts and other assets
│   └── config/               # App configuration
├── server/                   # Backend code (mock for demo)
│   ├── models/               # Data models
│   │   ├── User.js           # User model
│   │   ├── Connection.js     # Connection model
│   │   └── Hangout.js        # Hangout model
│   ├── routes/               # API routes
│   │   ├── auth.js           # Authentication routes
│   │   ├── connections.js    # Connection routes
│   │   ├── hangouts.js       # Hangout routes
│   │   └── user.js           # User profile routes
│   └── index.js              # Server entry point
├── App.js                    # App entry point
├── package.json              # Project dependencies
└── README.md                 # Project documentation
```

## Getting Started

### Prerequisites
- Node.js (v14 or later)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- For mobile testing: Expo Go app on your physical device or an Android/iOS emulator

### Installation and Setup
1. Clone the repository:
   ```bash
   git clone https://github.com/sakshamojha56/HangSync.git
   cd HangSync
   ```

2. Install dependencies:
   ```bash
   npm install
   # or
   yarn install
   ```

3. Start the mock backend server (keep this terminal window open):
   ```bash
   npm run server
   # or
   yarn server
   ```
   
   You should see a message confirming the server is running:
   ```
   Server running on port 3000
   For OTP demonstration, use code: 123456
   ```

4. In a new terminal window, start the React Native development server:
   ```bash
   npm start
   # or
   yarn start
   ```
   This will open the Expo developer tools in your browser.

5. Run on a device or emulator:
   - For physical device: Scan the QR code with the Expo Go app (Android) or the Camera app (iOS)
   - For emulator: Press 'a' in the terminal to open on Android emulator or 'i' for iOS simulator
   - For web testing: Press 'w' to open in a web browser (some features may be limited)

### Demo Login
- Phone number: You can enter any valid phone number format
- OTP code: Use `123456` for the verification code
- For onboarding: Select at least 3 connections during the initial setup

### Troubleshooting
- If you encounter network errors, ensure both your device and development machine are on the same network
- For "Module not found" errors, try running `npm install` again and restart the development server
- Clear the Metro bundler cache with `expo start -c` if you experience rendering issues

## Technology Stack

- **React Native**: Cross-platform mobile app framework
- **D3.js/Vis.js**: Graph visualization library
- **Redux Toolkit**: State management
- **Node.js**: Backend server (mock)
- **Express**: API framework
- **React Navigation**: Navigation management
- **Expo**: Development platform

## Deployment

### Mobile App Deployment
To deploy the HangSync mobile app to production:

1. **Expo Build**
   ```bash
   expo build:android    # For Android APK/AAB
   # or
   expo build:ios        # For iOS IPA
   ```

2. **EAS Build (Recommended)**
   ```bash
   # Install EAS CLI
   npm install -g eas-cli
   
   # Configure EAS
   eas build:configure
   
   # Build for stores
   eas build --platform android
   eas build --platform ios
   ```

3. **Publish to Stores**
   - Follow the [Google Play Console](https://play.google.com/console/) instructions for Android
   - Follow the [App Store Connect](https://appstoreconnect.apple.com/) instructions for iOS

### Backend Deployment
To deploy the backend to a production environment:

1. **Prepare Environment Variables**
   Create a `.env` file with necessary configuration:
   ```
   PORT=3000
   NODE_ENV=production
   JWT_SECRET=your_jwt_secret
   # Add database connection strings and other config
   ```

2. **Deploy to a Cloud Provider**
   - **Heroku**:
     ```bash
     heroku create
     git push heroku main
     ```
   
   - **AWS Elastic Beanstalk**:
     ```bash
     eb init
     eb create
     eb deploy
     ```
   
   - **Digital Ocean App Platform**:
     Connect your repository and follow the deployment wizard

3. **Set Up Database**
   - For production, replace the mock data with a real database like MongoDB
   - Update the connection logic in the server code

4. **Configure CORS**
   - Update CORS settings to allow only your mobile app's domain

## Implementation Progress

- ✅ Enhanced social graph visualization with connection strength indicators
- ✅ Multi-step hangout creation flow
- ✅ Connection search functionality
- ✅ Connection details modal for viewing mutual friends
- ✅ Approval workflow for 2nd-degree connections
- ✅ Improved UI with animations and transitions
- ⏳ Real-time chat functionality
- ⏳ Push notifications integration
- ⏳ Persistent data storage with real backend integration

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is open source and available under the [MIT License](LICENSE).

## User Guide

### Authentication
1. **Launch the app**: You'll be greeted with the authentication screen
2. **Enter your phone number**: Any valid format works for the demo
3. **Enter OTP**: Use code `123456` for verification
4. **Create profile**: Add your name, photo, and short bio

### Onboarding
1. **Select top connections**: Choose at least 3 people from the suggested connections
2. **Confirm selection**: These will become your 1st-degree connections
3. **View social graph**: After onboarding, you'll see your connections visualized

### Exploring Your Social Graph
1. **Navigate to Connections tab**: View your full social network
2. **Interact with the graph**: Tap on nodes to see connection details
3. **Search for connections**: Use the search bar to find specific people
4. **View connection details**: Tap on a 2nd-degree connection to see mutual friends

### Creating a Hangout
1. **Navigate to Create Hangout tab** or tap "Create Hangout" from a connection's profile
2. **Step 1 - Select people**: Choose who to invite (both 1st and 2nd-degree connections)
3. **Review approval requirements**: For 2nd-degree connections, you'll see which mutual friends need to approve
4. **Step 2 - Activity details**: Select an activity type and add details
5. **Create the hangout**: Invites will be sent to all participants
6. **Wait for responses**: Track status on the Home screen

### Managing Requests
1. **Navigate to Requests tab**: View incoming hangout invites and approval requests
2. **Approve or decline**: Respond to requests from your connections
3. **Bridging connections**: Approve when a 1st-degree connection wants to invite your other friend

### Home Screen
1. **View upcoming hangouts**: See all confirmed plans
2. **Check pending invites**: Respond to hangout invitations
3. **Activity feed**: See recent activities in your social circle

## Architecture

### Mobile App Architecture
The HangSync mobile app follows a modular architecture with the following key components:

1. **Redux State Management**
   - **Auth Slice**: Handles user authentication, OTP verification, and session management
   - **Connections Slice**: Manages 1st and 2nd-degree connections, search, and the social graph
   - **Hangouts Slice**: Handles creating, managing, and responding to hangout invitations
   - **User Slice**: Manages user profile information

2. **Screen Components**
   - Container components that connect to Redux and handle business logic
   - Each screen focuses on a specific feature (auth, connections, hangouts, etc.)
   - Uses a mix of React hooks and Redux for state management

3. **Reusable UI Components**
   - Presentational components with minimal business logic
   - Styled consistently using the app's theme
   - Organized by feature domain for better maintainability

4. **Navigation**
   - Uses React Navigation with a combination of stack and tab navigators
   - Conditional navigation based on authentication and onboarding status
   - Deep linking support for notifications

### Backend Architecture
The mock backend uses Express.js and provides the following endpoints:

1. **Authentication API**
   - `/api/auth/send-otp`: Generates and sends OTP for verification
   - `/api/auth/verify-otp`: Verifies the OTP and starts the auth process
   - `/api/auth/login`: Creates a user session after successful verification
   - `/api/auth/me`: Returns the current user profile

2. **Connections API**
   - `/api/connections`: Get all connections (1st and 2nd degree)
   - `/api/connections/requests`: Manage connection requests
   - `/api/connections/search`: Search for connections

3. **Hangouts API**
   - `/api/hangouts`: CRUD operations for hangouts
   - `/api/hangouts/invites`: Manage hangout invitations
   - `/api/hangouts/approvals`: Handle approval requests for 2nd-degree connections

### Data Flow
1. User interacts with the UI
2. Screen component dispatches Redux actions
3. Thunk middleware makes API calls to the backend
4. Backend processes the request and returns a response
5. Redux updates the state based on the response
6. UI re-renders with the updated data

This architecture enables a clean separation of concerns, making the codebase easier to maintain and extend.

## Testing and Quality Assurance

### Running Tests
The project includes various types of tests to ensure code quality:

1. **Unit Tests**
   ```bash
   npm run test:unit
   ```
   Tests individual components and functions in isolation.

2. **Integration Tests**
   ```bash
   npm run test:integration
   ```
   Tests interactions between components and services.

3. **End-to-End Tests**
   ```bash
   npm run test:e2e
   ```
   Tests complete user flows from the UI to the backend.

4. **Linting**
   ```bash
   npm run lint
   ```
   Checks code for style and potential issues.

5. **Type Checking**
   ```bash
   npm run typecheck
   ```
   Verifies TypeScript types throughout the codebase.

### Test Coverage
To generate a test coverage report:
```bash
npm run test:coverage
```
This will create a detailed report in the `coverage` directory.

### Continuous Integration
The repository is configured with GitHub Actions for continuous integration:
- Tests run automatically on pull requests
- Linting and type checking enforce code quality standards
- Build verification ensures the app can be built for all platforms

### Manual Testing Checklist
Before submitting a PR, ensure you've manually tested:
- Authentication flow with OTP
- Social graph visualization and interaction
- Creating hangouts with both 1st and 2nd-degree connections
- Approval workflow for 2nd-degree connections
- Dark/light mode switching
- Device orientation changes
- Different screen sizes (phone and tablet)