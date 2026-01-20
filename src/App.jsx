import React, { useState, useEffect } from 'react';
import Register from './Register';
import Login from './Login';
import Profile from './Profile';
import Home from './Home';
import { getToken } from './auth';
import { getProfile } from './api';
import './App.css';
import { Button } from 'antd';

export default function App() {
  const [page, setPage] = useState('login');
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = getToken();
    if (token) {
      getProfile(token).then(profile => {
        if (profile && !profile.error) {
          setUser(profile);
          setPage('home');
        }
      });
    }
  }, []);

  function handleRegistered() {
    setPage('login');
  }
  function handleLoggedIn() {
    const token = getToken();
    getProfile(token).then(profile => {
      setUser(profile);
      setPage('home');
    });
  }
  function handleLogout() {
    setUser(null);
    setPage('login');
  }

  return (
    <div style={{maxWidth:400,margin:'auto',padding:20}}>
      {/* Ant Design Button for verification */}
      <div style={{ margin: '16px 0' }}>
        <Button type="primary">Antd Button</Button>
      </div>
      {page === 'register' && <Register onRegistered={handleRegistered} />}
      {page === 'login' && <Login onLoggedIn={handleLoggedIn} />}
      {page === 'home' && user && <>
        <Home name={user.name} />
        <button onClick={() => setPage('profile')}>Profile</button>
        <button onClick={handleLogout}>Logout</button>
      </>}
      {page === 'profile' && user && <Profile onLogout={handleLogout} />}
      {page !== 'register' && <button onClick={() => setPage('register')}>Go to Register</button>}
      {page !== 'login' && <button onClick={() => setPage('login')}>Go to Login</button>}
    </div>
  );
}
