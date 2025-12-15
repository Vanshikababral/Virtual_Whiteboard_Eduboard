// // src/App.jsx (The new, clean Router Hub)
// import React from 'react';
// import { Routes, Route, Navigate } from 'react-router-dom';
// import { useAuth } from './context/authContext'; // Assuming this context exists
// import Login from './pages/Login'; // Adjust path if needed
// import SignUp from './pages/SignUp'; // Adjust path if needed
// import Dashboard from './pages/Dashboard'; // Adjust path if needed
// import Room from './pages/Room'; // The page where the whiteboard will live
// import ProtectedRoute from './components/ProtectedRoute'; // Assuming you have this component
// import { ThemeProvider } from './context/ThemeContext'; // Retain ThemeProvider logic if necessary, though it should be in main.jsx

// // --- IMPORTANT: THE WHITEBOARD SETUP LOGIC IS GONE FROM HERE ---

// function AppContent() {
//   const { isAuthenticated, loading } = useAuth();
  
//   if (loading) {
//       // Simple loading state while auth check runs
//       return (
//           <div className="min-h-screen flex items-center justify-center">
//               Loading application...
//           </div>
//       );
//   }

//   return (
//     <Routes>
//       {/* Public Routes */}
//       <Route path="/login" element={<Login />} />
//       <Route path="/signup" element={<SignUp />} />

//       {/* Protected Routes */}
//       <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
//       <Route path="/room/:code" element={<ProtectedRoute><Room /></ProtectedRoute>} /> 

//       {/* Default Route */}
//       <Route 
//         path="/" 
//         element={isAuthenticated ? <Navigate to="/dashboard" /> : <Navigate to="/login" />} 
//       />
//     </Routes>
//   );
// }

// // Since main.jsx already wraps App in ThemeProvider, we simplify this export
// export default function App() {
//   // NOTE: If you still need access to useTheme() in a layout component, 
//   // you might move AppContent into a layout. For now, this structure is clean.
//   return <AppContent />;
// }

import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Pages
import Dashboard from './pages/Dashboard';
import Room from './pages/Room';
import Login from './pages/Login';
import Signup from './pages/Signup';
import LandingPage from './pages/LandingPage';
import PrivacyPolicy from './pages/PrivacyPolicy'; // <--- NEW
import TermsOfService from './pages/TermsOfService'; // <--- NEW

// Protected Route Wrapper
const ProtectedRoute = ({ children }) => {
  return children;
};

function App() {
  return (
    <>
      <Toaster position="top-right" />
      <Routes>
        {/* PUBLIC ROUTES */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        
        {/* LEGAL ROUTES (NEW) */}
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<TermsOfService />} />

        {/* PROTECTED ROUTES */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
        
        <Route path="/room/:code" element={
          <ProtectedRoute>
            <Room />
          </ProtectedRoute>
        } />
      </Routes>
    </>
  );
}

export default App;