# Hangzy

<p align="center">
<img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge" />
  <img alt="React Native" src="https://img.shields.io/badge/React%20Native-61DAFB?style=for-the-badge" />
  <img alt="Expo" src="https://img.shields.io/badge/Expo-000020?style=for-the-badge" />
  <img alt="Redux" src="https://img.shields.io/badge/Redux-764ABC?style=for-the-badge" />
  <img alt="Express" src="https://img.shields.io/badge/Express-000000?style=for-the-badge" />
  <img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge" />
</p>

<p align="center">
  <strong>A mobile-first social coordination app for planning hangouts, managing connections, and turning intent into shared plans.</strong>
</p>

Hangzy combines mobile social workflows with a backend for authentication, users, connections, and hangout planning. The project includes a React Native app, Redux-based state modules, navigation flows, and an Express/MongoDB server.

## Core Capabilities

- Provides onboarding, authentication, profile, connection, request, and hangout creation screens.
- Uses Redux slices for auth, user, connections, and hangout state.
- Includes backend routes and models for users, connections, and hangouts.
- Supports mobile and web execution through Expo workflows.

## Technical Architecture

The repository contains an Expo React Native client and an Express backend. Client navigation, screens, services, and shared components are organized under app, while server models and routes live under server.

## Architecture Diagram

```mermaid
%%{init: {"flowchart": {"nodeSpacing": 55, "rankSpacing": 70, "curve": "basis"}, "themeVariables": {"fontSize": "16px", "fontFamily": "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"}}}%%
flowchart TD
  Mobile["Expo Mobile App"] --> Navigation["React Navigation"]
  Navigation --> Screens["Auth, Home,<br/>Connections, Hangouts"]
  Screens --> Redux["Redux Toolkit State"]
  Redux --> API["Express API"]
  API --> Models["Mongoose Models"]
  Models --> MongoDB["MongoDB Database"]
  API --> Redux
  Screens --> Graph["Connection Graph<br/>Visualization"]

  classDef inputs fill:#E0F2FE,stroke:#0284C7,color:#0C4A6E,stroke-width:2.5px;
  classDef process fill:#EDE9FE,stroke:#7C3AED,color:#4C1D95,stroke-width:2.5px;
  classDef data fill:#CCFBF1,stroke:#0D9488,color:#134E4A,stroke-width:2.5px;
  classDef agent fill:#FCE7F3,stroke:#DB2777,color:#831843,stroke-width:2.5px;
  classDef output fill:#FEF9C3,stroke:#CA8A04,color:#713F12,stroke-width:2.5px;
  class Mobile inputs;
  class Navigation,Screens,Redux,API,Graph process;
  class Models,MongoDB data;
  linkStyle default stroke:#475569,stroke-width:2.5px;
```

## Technology Stack

- React Native and Expo for cross-platform mobile delivery.
- React Navigation for screen flow.
- Redux Toolkit for application state management.
- Express, Mongoose, JWT, and bcrypt for backend services.
- D3 and react-native-svg for connection graph visualization.

## Repository Structure

- `App.js` - Client application entry point.
- `app/navigation/AppNavigator.js` - Mobile navigation setup.
- `app/screens` - Application screens.
- `app/services` - Redux slices and service state.
- `server/index.js` - Backend entry point.
- `server/models` - MongoDB data models.

## Getting Started

```bash
npm install
```

```bash
npm run dev
```

## Professional Context

This project demonstrates mobile product engineering, full-stack JavaScript architecture, and social planning workflow design.
