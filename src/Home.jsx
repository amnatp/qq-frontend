import React from 'react';
import { Typography, Card } from 'antd';

const { Title, Text } = Typography;

export default function Home({ name }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
      <Card style={{ padding: 32, maxWidth: 480, width: '100%', textAlign: 'center', borderRadius: 16, boxShadow: '0 4px 24px rgba(26,35,126,0.08)' }}>
        <Title level={2} style={{ color: '#1a237e', marginBottom: 16 }}>
          Welcome, {name}!
        </Title>
        <Text style={{ fontSize: 18, color: '#64748b' }}>
          You have successfully logged in to the WICE Logistics Portal.
        </Text>
      </Card>
    </div>
  );
}
