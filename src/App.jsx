import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage';
import FunFactsPage from './pages/FunFactsPage';
// UNCOMMENT/ADD THIS LINE
import LoginPage from './pages/LoginPage';

function App() {
  return (
    <Router>
      <div className="bg-violet-50 text-violet-900 font-sans min-h-screen">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/fun-facts" element={<FunFactsPage />} />
          {/* UNCOMMENT/ADD THIS LINE */}
          <Route path="/login" element={<LoginPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;