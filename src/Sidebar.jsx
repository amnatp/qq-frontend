import React, { useState } from 'react';
import { Layout, Menu, Button, Drawer } from 'antd';
import {
  MenuUnfoldOutlined,
  MenuFoldOutlined,
  HomeOutlined,
  UserOutlined,
  LogoutOutlined,
  DashboardOutlined,
} from '@ant-design/icons';

const { Sider } = Layout;

const menuItems = [
  { key: 'home', icon: <HomeOutlined />, label: 'Home' },
  { key: 'profile', icon: <UserOutlined />, label: 'Profile' },
  { key: 'dashboard', icon: <DashboardOutlined />, label: 'Dashboard' },
  { key: 'logout', icon: <LogoutOutlined />, label: 'Logout' },
];

export default function Sidebar({ collapsed, onCollapse, selectedKey, onMenuClick }) {
  const [drawerVisible, setDrawerVisible] = useState(false);

  const handleMenuClick = (e) => {
    if (onMenuClick) onMenuClick(e.key);
    setDrawerVisible(false);
  };

  return (
    <>
      {/* Hamburger for mobile */}
      <Button
        className="sidebar-hamburger"
        type="text"
        icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
        onClick={() => setDrawerVisible(true)}
        style={{ position: 'fixed', top: 16, left: 16, zIndex: 1001, display: 'none' }}
      />
      {/* Responsive Drawer for mobile */}
      <Drawer
        placement="left"
        closable={false}
        onClose={() => setDrawerVisible(false)}
        visible={drawerVisible}
        bodyStyle={{ padding: 0 }}
        width={220}
      >
        <Menu
          mode="inline"
          selectedKeys={[selectedKey]}
          onClick={handleMenuClick}
          items={menuItems}
          style={{ height: '100%', borderRight: 0 }}
        />
      </Drawer>
      {/* Sider for desktop */}
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={onCollapse}
        breakpoint="md"
        collapsedWidth={0}
        width={220}
        style={{
          minHeight: '100vh',
          position: 'fixed',
          left: 0,
          top: 0,
          zIndex: 1000,
          background: 'var(--wice-primary)',
          boxShadow: '2px 0 8px 0 rgba(26,35,126,0.08)'
        }}
        className="sidebar-sider"
      >
        <div style={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 700,
          fontSize: 22,
          color: 'var(--wice-accent)',
          letterSpacing: 2,
          background: 'rgba(255,255,255,0.04)',
          borderBottom: '1px solid #223',
        }}>
          <span style={{ fontWeight: 900, marginRight: 6 }}>WICE</span> LOGISTICS
        </div>
        <Menu
          mode="inline"
          selectedKeys={[selectedKey]}
          onClick={handleMenuClick}
          items={menuItems}
          style={{
            height: '100%',
            borderRight: 0,
            background: 'var(--wice-primary)',
            color: 'var(--wice-accent)',
            fontWeight: 500,
            fontSize: 16,
          }}
          theme="dark"
        />
      </Sider>
      <style>{`
        @media (max-width: 768px) {
          .sidebar-sider {
            display: none !important;
          }
          .sidebar-hamburger {
            display: block !important;
          }
        }
        .sidebar-sider .ant-menu-dark.ant-menu-inline .ant-menu-item-selected {
          background: var(--wice-accent) !important;
          color: #fff !important;
        }
        .sidebar-sider .ant-menu-dark.ant-menu-inline .ant-menu-item {
          color: var(--wice-accent);
        }
        .sidebar-sider .ant-menu-dark.ant-menu-inline .ant-menu-item:hover {
          background: rgba(0,188,212,0.15) !important;
          color: #fff !important;
        }
      `}</style>
    </>
  );
}
