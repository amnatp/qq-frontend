
import React, { useState, useEffect } from 'react';
import { getToken } from './auth';
import { clearToken } from './auth';
import Login from './Login';
import Home from './Home';
import Profile from './Profile';
import { getProfile } from './api';
import {
  HomeOutlined,
  UserOutlined,
  DashboardOutlined,
  FileTextOutlined,
  LogoutOutlined,
} from '@ant-design/icons';
import { Breadcrumb, Layout, Menu, theme } from 'antd';

const { Header, Content, Footer, Sider } = Layout;

function getItem(label, key, icon, children) {
  return {
    key,
    icon,
    children,
    label,
  };
}

const items = [
  getItem('Home', 'home', <HomeOutlined />),
  getItem('Profile', 'profile', <UserOutlined />),
  getItem('Dashboard', 'dashboard', <DashboardOutlined />),
  getItem('Documents', 'documents', <FileTextOutlined />),
  getItem('Logout', 'logout', <LogoutOutlined />),
];

const App = () => {
  const [collapsed, setCollapsed] = useState(false);
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  // Track selected menu key for navigation
  const [selectedKey, setSelectedKey] = useState('home');
  const [user, setUser] = useState(null);

  // Auth check
  const [authenticated, setAuthenticated] = useState(false);
  useEffect(() => {
    const token = getToken();
    setAuthenticated(!!token);
    if (!token && window.location.pathname !== '/login') {
      window.location.href = '/login';
    }
    if (token) {
      getProfile(token).then(profile => {
        if (profile && !profile.error) setUser(profile);
      });
    }
  }, []);

  const handleMenuClick = ({ key }) => {
    if (key === 'logout') {
      clearToken();
      window.location.reload();
      return;
    }
    setSelectedKey(key);
  };

  // If not authenticated and on /login, show Login page
  if (!authenticated && window.location.pathname === '/login') {
    return <Login onLoggedIn={() => window.location.href = '/'} />;
  }
  // If not authenticated and not on /login, block rendering (redirect will happen)
  if (!authenticated) return null;

  // Breadcrumb mapping
  const breadcrumbMap = {
    home: [{ title: 'Home' }],
    profile: [{ title: 'Profile' }],
    dashboard: [{ title: 'Dashboard' }],
    documents: [{ title: 'Documents' }],
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider collapsible collapsed={collapsed} onCollapse={setCollapsed}>
        <div className="demo-logo-vertical" />
        <Menu
          theme="dark"
          selectedKeys={[selectedKey]}
          mode="inline"
          items={items}
          onClick={handleMenuClick}
        />
      </Sider>
      <Layout>
        {/* <Header style={{ padding: 0, background: colorBgContainer }} /> */}
        <Content style={{ margin: '0 16px' }}>
          <Breadcrumb
            separator={<span style={{ color: '#fff', fontWeight: 700, fontSize: 18, margin: '0 8px' }}>{'>'}</span>}
            style={{
              margin: '16px 0',
              color: 'white',
              background: 'linear-gradient(90deg, #0ea5e9 0%, #2563eb 100%)',
              padding: '12px 18px',
              borderRadius: '14px',
              fontSize: '18px',
              fontWeight: 600,
              boxShadow: '0 2px 12px 0 rgba(14,165,233,0.10)',
              letterSpacing: '0.5px',
              width: '100%',
              border: '1px solid #2563eb',
            }}
            itemRender={(route, params, routes, paths) => (
              <span style={{ color: '#fff', textShadow: '0 1px 4px #2563eb22' }}>{route.title}</span>
            )}
            items={breadcrumbMap[selectedKey] || []}
          />
          <div
            style={{
              // padding: 24,
              minHeight: 360,
              background: colorBgContainer,
              borderRadius: borderRadiusLG,
            }}
          >
            {selectedKey === 'home' && <Home name={user?.name || 'User'} />}
            {selectedKey === 'profile' && <Profile onLogout={handleMenuClick} />}
            {selectedKey === 'dashboard' && <div>Dashboard content coming soon.</div>}
            {selectedKey === 'documents' && <div>Documents page coming soon.</div>}
          </div>
        </Content>
        <Footer style={{ textAlign: 'center' }}>
          Ant Design ©{new Date().getFullYear()} Created by Ant UED
        </Footer>
      </Layout>
    </Layout>
  );
};

export default App;
