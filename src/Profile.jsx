import React, { useState, useEffect } from 'react';
import { getProfile, updatePassword } from './api';
import { getToken, clearToken } from './auth';

const avatarUrl = 'https://ui-avatars.com/api/?background=random&name=User';

export default function Profile({ onLogout }) {
  const [profile, setProfile] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    getProfile(getToken()).then(setProfile);
  }, []);

  async function handlePasswordUpdate(e) {
    e.preventDefault();
    const res = await updatePassword(getToken(), newPassword);
    setMsg(res.message || res.error);
    setNewPassword('');
  }

  function handleLogout() {
    clearToken();
    onLogout();
  }

  if (!profile) return <div>Loading...</div>;
  return (
    <div>
      <img src={avatarUrl} alt="avatar" style={{width:80, borderRadius:'50%'}} />
      <h2>{profile.name}</h2>
      <div>Email: {profile.email}</div>
      <div>Department: {profile.department}</div>
      <div>Team: {profile.team}</div>
      <form onSubmit={handlePasswordUpdate}>
        <input type="password" placeholder="New Password" value={newPassword} onChange={e => setNewPassword(e.target.value)} required />
        <button type="submit">Update Password</button>
      </form>
      {msg && <div>{msg}</div>}
      <button onClick={handleLogout}>Logout</button>
    </div>
  );
}
