import React, { useState, useEffect } from 'react';
import { register, getMeta } from './api';
import { Form, Input, Button, Select, Card, Typography } from 'antd';

export default function Register({ onRegistered }) {
  const [form] = Form.useForm();
  const [meta, setMeta] = useState({ departments: [], teams: [] });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getMeta().then(setMeta);
  }, []);

  async function handleFinish(values) {
    setLoading(true);
    const res = await register(values);
    setLoading(false);
    if (res.error) setError(res.error);
    else onRegistered();
  }

  return (
    <div className="wice-card">
      {/* <img src="/logo192.png" alt="WICE Logistics" className="wice-logo" /> */}
      <div className="wice-title">WICE Logistics</div>
      <div className="wice-subtitle">Create your secure account</div>
      {error && <div className="wice-error">{error}</div>}
      <Form
        form={form}
        layout="vertical"
        className="wice-form"
        onFinish={handleFinish}
        autoComplete="off"
      >
        <Form.Item label="Name" name="name" rules={[{ required: true, message: 'Please enter your name' }]}>
          <Input placeholder="Full Name" size="large" />
        </Form.Item>
        <Form.Item label="Email" name="email" rules={[{ required: true, type: 'email', message: 'Please enter a valid email' }]}>
          <Input placeholder="Email Address" size="large" />
        </Form.Item>
        <Form.Item label="Department" name="department" rules={[{ required: true, message: 'Please select a department' }]}>
          <Select placeholder="Select Department" size="large">
            {meta.departments.map(dep => <Select.Option key={dep} value={dep}>{dep}</Select.Option>)}
          </Select>
        </Form.Item>
        <Form.Item label="Team" name="team" rules={[{ required: true, message: 'Please select a team' }]}>
          <Select placeholder="Select Team" size="large">
            {meta.teams.map(team => <Select.Option key={team} value={team}>{team}</Select.Option>)}
          </Select>
        </Form.Item>
        <Form.Item label="Password" name="password" rules={[{ required: true, min: 6, message: 'Password must be at least 6 characters' }]}>
          <Input.Password placeholder="Password" size="large" />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit" block size="large" loading={loading}>
            Register
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
}
