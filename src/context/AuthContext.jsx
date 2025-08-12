import React, { createContext, useState, useContext } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  // Check localStorage for a token to determine initial login state
  const [authToken, setAuthToken] = useState(localStorage.getItem('auth_token'));

  const login = (token) => {
    localStorage.setItem('auth_token', token);
    setAuthToken(token);
  };

  const logout = () => {
    localStorage.removeItem('auth_token');
    setAuthToken(null);
  };

  const value = {
    authToken,
    isLoggedIn: !!authToken,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook to easily access auth state
export const useAuth = () => {
  return useContext(AuthContext);
};