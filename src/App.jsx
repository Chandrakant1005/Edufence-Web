import "./index.css";
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Login from './Components/Login';
import Signup from './Components/Signup';
import ProtectedRoute from './Components/ProtectedRoute';
import Dashboard from './Components/Dashboard';
import Attendence from './Components/Attendence';
import Support from './Components/Support';
import Navbar from './Components/Navbar';
import CompleteProfile from './Components/CompleteProfile';
import { useState } from 'react';

function AppContent() {
  const [page, setPage] = useState("Home");
  return (
    <div className="flex flex-row w-screen h-screen overflow-hidden bg-gradient-l from-green-300 to-gray-200">
      <Navbar page={page} setPage={setPage}/>
      <div className="flex-1 overflow-y-auto h-screen bg-gradient-to-br from-blue-100 via-white to-purple-100">
        <section id="dashboard-section"><Dashboard /></section>
        <section id="attendence-section"><Attendence /></section>
        <section id="support-section"><Support /></section>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <AppContent />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/complete-profile" 
            element={
              <ProtectedRoute>
                <CompleteProfile />
              </ProtectedRoute>
            }
          />
          <Route path="/" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}
