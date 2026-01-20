
import React, { useState, useEffect } from 'react';
import { getToken } from './auth';
import { clearToken } from './auth';
import Login from './Login';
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

  // Auth check
  const [authenticated, setAuthenticated] = useState(false);
  useEffect(() => {
    const token = getToken();
    setAuthenticated(!!token);
    if (!token && window.location.pathname !== '/login') {
      window.location.href = '/login';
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
          <Breadcrumb style={{ margin: '16px 0' }} items={[{ title: 'User' }, { title: 'Bill' }]} />
          <div
            style={{
              padding: 24,
              minHeight: 360,
              background: colorBgContainer,
              borderRadius: borderRadiusLG,
            }}
          >
            Bill is a cat.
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
