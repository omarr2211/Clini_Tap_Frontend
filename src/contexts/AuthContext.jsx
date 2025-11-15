import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';
import { loginUser, loginDoctor, loginAdmin, loginSupervisor, signupUser, signupDoctor, updateProfile as updateProfileAPI, updatePassword as updatePasswordAPI } from '../api/auth';

// Create context
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true); // start loading until initial validation finishes

  // Load from localStorage when app starts
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    if (storedToken && storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setToken(storedToken);
      setUser(parsedUser);
    }
  }, []);

  // Keep axios Authorization header in sync
  useEffect(() => {
    if (token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete api.defaults.headers.common['Authorization'];
    }
  }, [token]);

  // Validate token on app start and set loading state
  useEffect(() => {
    const validateToken = async () => {
      const storedToken = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');
      
      if (storedToken && storedUser) {
        setIsLoading(true);
        try {
          // Try to validate the token by making a request to the backend
          const response = await fetch('/api/auth/me', {
            headers: {
              'Authorization': `Bearer ${storedToken}`,
              'Content-Type': 'application/json'
            },
            credentials: 'include'
          });
          
          if (response.ok) {
            const body = await response.json();
            const userData = body.user || body.doctor || body.admin || body.supervisor || body; // support various shapes
            setUser(userData);
            setToken(storedToken);
          } else {
            // Token is invalid, clear storage
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            setUser(null);
            setToken(null);
          }
        } catch (error) {
          console.error('Token validation failed:', error);
          // Clear storage on error
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setUser(null);
          setToken(null);
        } finally {
          setIsLoading(false);
        }
      } else {
        // Attempt cookie-based session if no local storage token
        setIsLoading(true);
        try {
          const response = await fetch('/api/auth/me', {
            credentials: 'include'
          });
          if (response.ok) {
            const body = await response.json();
            const userData = body.user || body.doctor || body.admin || body.supervisor || body;
            setUser(userData);
            setToken('cookie'); // marker value; real token is httpOnly cookie
          }
        } catch (e) {
        } finally {
          setIsLoading(false);
        }
      }
    };

    validateToken();
  }, []);

  // Listen for global logout event from axios interceptor
  useEffect(() => {
    const handler = () => {
      setUser(null);
      setToken(null);
    };
    window.addEventListener('auth:logout', handler);
    return () => window.removeEventListener('auth:logout', handler);
  }, []);

  // ✅ Login (user, doctor, admin, or supervisor)
  const login = async (email, password, userType) => {
    setIsLoading(true);
    try {
      
      let res;
      if (userType === 'doctor') {
        res = await loginDoctor({ email, password });
      } else if (userType === 'admin') {
        res = await loginAdmin({ email, password });
      } else if (userType === 'supervisor') {
        res = await loginSupervisor({ email, password });
      } else {
        res = await loginUser({ email, password });
      }

      const userData = res.data.user || res.data.doctor || res.data.supervisor || res.data;
      const jwtToken = res.data.token;

      setUser(userData);
      setToken(jwtToken);

      localStorage.setItem('user', JSON.stringify(userData));
      localStorage.setItem('token', jwtToken);

      setIsLoading(false);
      return true;
    } catch (error) {
      console.error('❌ Login failed:', error);
      console.error('❌ Error response:', error.response?.data);
      setIsLoading(false);
      return false;
    }
  };

  // ✅ Signup (user or doctor)
  const signup = async (formData, userType) => {
    setIsLoading(true);
    try {
      
      let res;
      if (userType === 'doctor') {
        res = await signupDoctor(formData);
      } else {
        res = await signupUser(formData);
      }

      const userData = res.data.user || res.data.doctor || res.data;
      const jwtToken = res.data.token;

      setUser(userData);
      setToken(jwtToken);

      localStorage.setItem('user', JSON.stringify(userData));
      localStorage.setItem('token', jwtToken);

      setIsLoading(false);
      return true;
    } catch (error) {
      console.error('❌ Signup failed:', error);
      setIsLoading(false);
      return false;
    }
  };

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } catch {}
    setUser(null);
    setToken(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };

  const updateProfile = async (newData) => {
    if (user && token) {
      try {
        
        const response = await updateProfileAPI(newData);
        
        const updatedUser = response.data.user;
        
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
        return true;
      } catch (error) {
        console.error('❌ Profile update failed:', error);
        console.error('❌ Error response:', error.response);
        console.error('❌ Error status:', error.response?.status);
        console.error('❌ Error data:', error.response?.data);
        return false;
      }
    } else {
      console.error('❌ No user or token available');
      return false;
    }
  };

  const updatePassword = async (currentPassword, newPassword) => {
    if (user && token) {
      try {
        const response = await updatePasswordAPI({ currentPassword, newPassword });
        const updatedUser = response.data.user;
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
        return true;
      } catch (error) {
        console.error('❌ Password update failed:', error);
        throw error; // Re-throw to handle in component
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,         // ✅ added so Login.jsx can use it directly
        token,
        isLoading,
        login,
        signup,
        logout,
        updateProfile,
        updatePassword,
        isAuthenticated: !!user && !!token
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Easy hook
export const useAuth = () => useContext(AuthContext);

// Export the context for direct use
export { AuthContext };
