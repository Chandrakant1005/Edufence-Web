# Firebase Setup for EduFence Authentication

## Prerequisites
- A Firebase project (create one at https://console.firebase.google.com/)
- Node.js and npm installed

## Setup Steps

### 1. Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project"
3. Enter project name: "EduFence"
4. Follow the setup wizard

### 2. Enable Authentication
1. In your Firebase project, go to "Authentication" in the left sidebar
2. Click "Get started"
3. Go to "Sign-in method" tab
4. Enable "Email/Password" provider
5. Click "Save"

### 3. Get Firebase Configuration
1. In your Firebase project, click the gear icon (⚙️) next to "Project Overview"
2. Select "Project settings"
3. Scroll down to "Your apps" section
4. Click the web icon (</>)
5. Register your app with a nickname (e.g., "EduFence Web")
6. Copy the firebaseConfig object

### 4. Update Firebase Configuration
1. Open `src/firebase.js`
2. Replace the placeholder configuration with your actual Firebase config:

```javascript
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project-id.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project-id.appspot.com",
  messagingSenderId: "your-sender-id",
  appId: "your-app-id"
};
```

### 5. Install Dependencies
```bash
npm install firebase react-router-dom
npm install
```

### 6. Run the Application
```bash
npm run dev
```

## Features Implemented

### Authentication
- ✅ Email/Password Sign Up
- ✅ Email/Password Sign In
- ✅ Protected Routes
- ✅ User State Management
- ✅ Logout Functionality

### UI/UX
- ✅ Glassmorphism Design Theme
- ✅ Responsive Design
- ✅ Loading States
- ✅ Error Handling
- ✅ Form Validation

### Navigation
- ✅ React Router Integration
- ✅ Route Protection
- ✅ Automatic Redirects

## File Structure
```
src/
├── Components/
│   ├── Login.jsx          # Login page with glassmorphism design
│   ├── Signup.jsx         # Signup page with form validation
│   ├── ProtectedRoute.jsx # Route protection component
│   └── Navbar.jsx         # Updated with logout functionality
├── contexts/
│   └── AuthContext.jsx    # Authentication state management
├── firebase.js           # Firebase configuration
└── App.jsx              # Main app with routing
```

## Usage
1. Users can sign up with email and password
2. Users can sign in with existing credentials
3. Authenticated users are redirected to dashboard
4. Unauthenticated users are redirected to login
5. Users can logout from the navbar

## Security Features
- Password confirmation validation
- Minimum password length requirement
- Protected routes for authenticated content
- Automatic session management
- Secure Firebase authentication 