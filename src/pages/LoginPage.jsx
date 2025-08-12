import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null);

    try {
      const response = await axios.post(`${API_URL}/login`, { username, password });
      // Store the token from Laravel Sanctum in localStorage
      localStorage.setItem('auth_token', response.data.token);
      // Redirect to the homepage after successful login
      navigate('/');
    } catch (err) {
      setError('Invalid credentials. Please try again.');
      console.error('Login failed:', err);
    }
  };

  return (
    <div className="flex items-center justify-center h-screen">
      <div className="w-full max-w-sm bg-white p-8 rounded-lg shadow-md">
        <h1 className="text-3xl font-bold text-violet-800 text-center mb-6">Admin Login</h1>
        <form onSubmit={handleLogin} className="space-y-6">
          <input 
            type="text" 
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username" 
            required 
            className="w-full p-3 border border-violet-200 rounded-md focus:ring-2 focus:ring-violet-500 outline-none"
          />
          <input 
            type="password" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password" 
            required 
            className="w-full p-3 border border-violet-200 rounded-md focus:ring-2 focus:ring-violet-500 outline-none"
          />
          <button type="submit" className="w-full p-3 bg-violet-500 text-white font-bold rounded-md hover:bg-violet-600 transition-colors">
            Login
          </button>
          {error && <p className="text-red-500 text-center text-sm">{error}</p>}
        </form>
      </div>
    </div>
  );
}

export default LoginPage;