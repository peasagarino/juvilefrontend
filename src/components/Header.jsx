import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

function Header() {
  const navigate = useNavigate();
  // Check if the authentication token exists in localStorage
  const isLoggedIn = !!localStorage.getItem('auth_token');

  const handleLogout = () => {
    // We will add the API call to logout later. For now, just clear the token.
    localStorage.removeItem('auth_token');
    // Redirect to the homepage after logout
    navigate('/');
    // Force a reload to update the header
    window.location.reload(); 
  };

  return (
    <header className="text-center py-8 border-b border-violet-200">
      <h1 className="text-4xl font-bold text-violet-800">Our Story</h1>
      <nav className="flex justify-center items-center gap-4 mt-4">
        <NavLink 
          to="/" 
          className={({ isActive }) => 
            `px-4 py-1 font-semibold transition-colors duration-200 ${
              isActive 
                ? 'text-violet-600 border-b-2 border-violet-600' 
                : 'text-violet-800 hover:text-violet-600'
            }`
          }
        >
          Timeline
        </NavLink>
        <NavLink 
          to="/fun-facts" 
          className={({ isActive }) => 
            `px-4 py-1 font-semibold transition-colors duration-200 ${
              isActive 
                ? 'text-violet-600 border-b-2 border-violet-600' 
                : 'text-violet-800 hover:text-violet-600'
            }`
          }
        >
          Fun Facts
        </NavLink>

        {/* This will show a Login or Logout button */}
        {isLoggedIn ? (
          <button 
            onClick={handleLogout} 
            className="px-4 py-1 font-semibold text-red-500 hover:text-red-700 transition-colors duration-200"
          >
            Logout
          </button>
        ) : (
          <NavLink 
            to="/login"
            className="px-4 py-1 font-semibold text-violet-800 hover:text-violet-600 transition-colors duration-200"
          >
            Admin Login
          </NavLink>
        )}
      </nav>
    </header>
  );
}

export default Header;