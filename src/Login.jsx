import React, { useState } from 'react';
import { login } from './api';
import { setToken } from './auth';
import { Form, Input, Button } from 'antd';

export default function Login({ onLoggedIn }) {
  const [form] = Form.useForm();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleFinish(values) {
    setLoading(true);
    const res = await login(values);
    setLoading(false);
    if (res.token) {
      setToken(res.token);
      onLoggedIn();
    } else {
      setError(res.error || 'Login failed');
    }
  }

  return (
    <div className="wice-card">
      {/* <img src="/logo192.png" alt="WICE Logistics" className="wice-logo" /> */}
      <div className="wice-title">WICE Logistics</div>
      <div className="wice-subtitle">Sign in to your account</div>
      {error && <div className="wice-error">{error}</div>}
      <Form
        form={form}
        layout="vertical"
        className="wice-form"
        onFinish={handleFinish}
        autoComplete="off"
      >
        <Form.Item label="Email" name="email" rules={[{ required: true, type: 'email', message: 'Please enter your email' }]}>
          <Input placeholder="Email Address" size="large" />
        </Form.Item>
        <Form.Item label="Password" name="password" rules={[{ required: true, message: 'Please enter your password' }]}>
          <Input.Password placeholder="Password" size="large" />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit" block size="large" loading={loading}>
            Login
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
}
