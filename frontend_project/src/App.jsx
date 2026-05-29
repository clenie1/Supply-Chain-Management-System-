import React, { useState, useEffect } from 'react';
import Login from './Components/Login';
import Dashboard from './Components/Dashboard';
import Create_account from './Components/Create_account';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [page, setPage] = useState('Login');

  useEffect(() => {
    // Check if user is already logged in
    fetch('http://localhost:5000/api/check-auth', {
      credentials: 'include'
    })
    .then(res => res.json())
    .then(data => {
      if (data.authenticated) {
        setIsLoggedIn(true);
        setPage('Dashboard');
        localStorage.setItem('username', data.username);
      }
    })
    .catch(() => {});
  }, []);

  const handleLogin = () => {
    setIsLoggedIn(true);
    setPage('Dashboard');
  };

  const handleLogout = async () => {
    setIsLoggedIn(false);
    setPage('Login');
  };

  // Show create account page
  if (page === 'Create_account') {
    return <Create_account setPage={setPage} />;
  }

  // Show login page
  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} setPage={setPage} />;
  }

  // Show dashboard
  return <Dashboard onLogout={handleLogout} />;
}

export default App;