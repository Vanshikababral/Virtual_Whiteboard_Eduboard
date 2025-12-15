import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/auth/me', { 
        withCredentials: true 
      });
      
      if (res.data.success && res.data.data?.user) {
        // FIX: Access the user object nested under res.data.data
        const currentUser = res.data.data.user;
        setUser({
          ...currentUser,
          // Normalize role to lowercase for frontend consistency
          role: currentUser.role.toLowerCase() 
        });
        return true;
      }
    } catch (error) {
      console.log('Auth check failed:', error.message);
      setUser(null);
    } finally {
      setLoading(false);
    }
    return false;
  };

  const login = async (email, password) => {
    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', 
        { email, password },
        { withCredentials: true }
      );
      
      if (res.data.success) {
        // FIX: Access the user object nested under res.data.data
        const loggedInUser = res.data.data;
        
        setUser({
          ...loggedInUser,
          // Normalize role to lowercase for frontend consistency
          role: loggedInUser.role.toLowerCase() 
        });
        
        return { success: true, message: 'Login successful' };
      }
      
      // FIX: Use 'error' property for backend failure message
      return { success: false, message: res.data.error || 'Login failed' };
      
    } catch (error) {
      return { 
        success: false, 
        // FIX: Use 'error' property for backend failure message
        message: error.response?.data?.error || 'Login failed' 
      };
    }
  };

  const signup = async (name, email, password, role) => {
    try {
      const res = await axios.post('http://localhost:5000/api/auth/signup', 
        { name, email, password, role },
        { withCredentials: true }
      );
      
      if (res.data.success) {
        // FIX: Access the user object nested under res.data.data
        const newUser = res.data.data;
        
        setUser({
          ...newUser,
          // Normalize role to lowercase for frontend consistency
          role: newUser.role.toLowerCase()
        });
        
        return { success: true, message: 'Signup successful' };
      }
      
      // FIX: Use 'error' property for backend failure message
      return { success: false, message: res.data.error || 'Signup failed' };
      
    } catch (error) {
      return { 
        success: false, 
        // FIX: Use 'error' property for backend failure message
        message: error.response?.data?.error || 'Signup failed' 
      };
    }
  };

  const logout = async () => {
    try {
      await axios.post('http://localhost:5000/api/auth/logout', {}, { withCredentials: true });
      setUser(null);
      return { success: true };
    } catch (error) {
      return { success: false, message: 'Logout failed' };
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const value = {
    user,
    loading,
    login,
    signup,
    logout,
    checkAuth,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};