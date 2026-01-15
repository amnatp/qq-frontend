import React, { useState, useEffect } from 'react';
import { register, getMeta } from './api';

export default function Register({ onRegistered }) {
  const [form, setForm] = useState({ name: '', email: '', department: '', team: '', password: '' });
  const [meta, setMeta] = useState({ departments: [], teams: [] });
  const [error, setError] = useState('');

  useEffect(() => {
    getMeta().then(setMeta);
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const res = await register(form);
    if (res.error) setError(res.error);
    else onRegistered();
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Register</h2>
      {error && <div style={{color:'red'}}>{error}</div>}
      <input name="name" placeholder="Name" value={form.name} onChange={handleChange} required />
      <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} required />
      <select name="department" value={form.department} onChange={handleChange} required>
        <option value="">Select Department</option>
        {meta.departments.map(dep => <option key={dep} value={dep}>{dep}</option>)}
      </select>
      <select name="team" value={form.team} onChange={handleChange} required>
        <option value="">Select Team</option>
        {meta.teams.map(team => <option key={team} value={team}>{team}</option>)}
      </select>
      <input name="password" type="password" placeholder="Password" value={form.password} onChange={handleChange} required />
      <button type="submit">Register</button>
    </form>
  );
}
