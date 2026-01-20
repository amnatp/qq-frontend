import React, { useState, useEffect } from 'react';
import Register from './Register';
import Login from './Login';
import Profile from './Profile';
import Home from './Home';
import { getToken } from './auth';
import { getProfile } from './api';
import './App.css';
import { Button, Layout } from 'antd';
import Sidebar from './Sidebar';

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

  return user ? (
    <Layout style={{ minHeight: '100vh' }}>
      <Sidebar
        selectedKey={page}
        onMenuClick={key => {
          if (key === 'logout') handleLogout();
          else setPage(key);
        }}
      />
      <Layout style={{ marginLeft: 220, minHeight: '100vh', background: 'var(--wice-bg)' }}>
        <div style={{ padding: 24 }}>
          {page === 'home' && <Home name={user.name} />}
          {page === 'profile' && <Profile onLogout={handleLogout} />}
          {page === 'dashboard' && <div>Dashboard content here</div>}
        </div>
      </Layout>
    </Layout>
  ) : (
    <div style={{maxWidth:400,margin:'auto',padding:20}}>
      {page === 'register' && <Register onRegistered={handleRegistered} />}
      {page === 'login' && <Login onLoggedIn={handleLoggedIn} />}
      {page !== 'register' && <button onClick={() => setPage('register')}>Go to Register</button>}
      {page !== 'login' && <button onClick={() => setPage('login')}>Go to Login</button>}
    </div>
  );
}
