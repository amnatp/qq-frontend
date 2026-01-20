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
      {/* Hamburger for mobile only */}
      <Button
        className="sidebar-hamburger fixed top-4 left-4 z-[1001] block md:hidden bg-wice-primary text-white border-none shadow-lg rounded-full w-12 h-12 flex items-center justify-center"
        type="text"
        icon={<MenuUnfoldOutlined style={{ fontSize: 24 }} />}
        onClick={() => setDrawerVisible(true)}
        style={{ fontSize: 24, padding: 0 }}
      />
      {/* Drawer for mobile menu */}
      <Drawer
        placement="left"
        closable={false}
        onClose={() => setDrawerVisible(false)}
        open={drawerVisible}
        bodyStyle={{ padding: 0, background: 'var(--wice-primary)' }}
        width={220}
        className="md:hidden"
        headerStyle={{ display: 'none' }}
        maskStyle={{ background: 'rgba(0,0,0,0.3)' }}
      >
        <div className="flex items-center justify-center h-16 font-extrabold text-2xl tracking-wide bg-white/5 border-b border-[#223] text-white">
          <span className="font-black mr-2">WICE</span> LOGISTICS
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
            color: '#fff',
            fontWeight: 500,
            fontSize: 16,
          }}
          theme="dark"
        />
      </Drawer>
      {/* Sider for desktop only */}
      <Sider
        trigger={null}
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
        className="sidebar-sider hidden md:block"
      >
        <div className="flex items-center justify-center h-16 font-extrabold text-2xl tracking-wide bg-white/5 border-b border-[#223] text-white">
          <span className="font-black mr-2">WICE</span> LOGISTICS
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
            color: '#fff',
            fontWeight: 500,
            fontSize: 16,
          }}
          theme="dark"
        />
      </Sider>
      <style>{`
        .sidebar-sider .ant-menu-dark.ant-menu-inline .ant-menu-item-selected {
          background: var(--wice-accent) !important;
          color: #fff !important;
        }
        .sidebar-sider .ant-menu-dark.ant-menu-inline .ant-menu-item {
          color: #fff;
        }
        .sidebar-sider .ant-menu-dark.ant-menu-inline .ant-menu-item:hover {
          background: rgba(0,188,212,0.15) !important;
          color: #fff !important;
        }
      `}</style>
    </>
  );
}
