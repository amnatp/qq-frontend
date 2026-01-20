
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
        <Header style={{ padding: 0, background: colorBgContainer }} />
        <Content style={{ margin: '0 16px' }}>
          <Breadcrumb style={{ margin: '16px 0' }} items={breadcrumbMap[selectedKey] || []} />
          <div
            style={{
              padding: 24,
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
