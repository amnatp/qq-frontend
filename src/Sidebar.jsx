  import React, { useState } from "react";
import { Layout, Menu, Button, Drawer, Avatar, Tooltip } from "antd";
import {
  MenuUnfoldOutlined,
  MenuFoldOutlined,
  HomeOutlined,
  UserOutlined,
  LogoutOutlined,
  DashboardOutlined,
} from "@ant-design/icons";

const { Sider } = Layout;

const menuItems = [
  { key: "home", icon: <HomeOutlined />, label: "Home" },
  { key: "profile", icon: <UserOutlined />, label: "Profile" },
  { key: "dashboard", icon: <DashboardOutlined />, label: "Dashboard" },
  { key: "logout", icon: <LogoutOutlined />, label: "Logout" },
];

export default function Sidebar({
  collapsed,
  onCollapse,
  selectedKey,
  onMenuClick,
}) {
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [openKeys, setOpenKeys] = useState([]);

  const handleMenuClick = (e) => {
    if (onMenuClick) onMenuClick(e.key);
    setDrawerVisible(false);
  };

  const handleOpenChange = (keys) => {
    setOpenKeys(keys);
  };

  const renderMenuItem = (item) => ({
    key: item.key,
    icon: item.icon,
    label: item.label,
  });

  return (
    <>
      {/* Hamburger for mobile */}
      <Button
        className="fixed top-4 left-4 z-50 block md:hidden bg-wice-primary text-white border-2 border-white/20 shadow-2xl rounded-xl w-12 h-12 flex items-center justify-center hover:bg-wice-primary/90 hover:border-wice-accent/50 hover:shadow-lg active:scale-95 transition-all duration-300"
        type="text"
        icon={<MenuUnfoldOutlined className="text-xl" />}
        onClick={() => setDrawerVisible(true)}
      />

      {/* Drawer for mobile menu */}
      <Drawer
        placement="left"
        closable
        onClose={() => setDrawerVisible(false)}
        open={drawerVisible}
        width={260}
        bodyStyle={{
          padding: 0,
          background: "linear-gradient(180deg, #0d1566 0%, #1a237e 100%)",
        }}
        headerStyle={{
          background: "transparent",
          borderBottom: "1px solid rgba(255,255,255,0.1)",
        }}
        maskStyle={{ background: "rgba(0,0,0,0.5)" }}
        closeIcon={<MenuFoldOutlined className="text-white" />}
        className="md:hidden"
      >
        <div
          style={{
            height: 80,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderBottom: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          {/* <Avatar
            size={40}
            src="/wice-logo.png"
            className="bg-white shadow-lg border-2 border-wice-accent"
          /> */}
          <span className="ml-3 font-bold text-white text-lg tracking-wide">
            WICE LOGISTICS
          </span>
        </div>
        <Menu
          mode="inline"
          selectedKeys={[selectedKey]}
          openKeys={openKeys}
          onOpenChange={handleOpenChange}
          onClick={handleMenuClick}
          items={menuItems.map(renderMenuItem)}
          theme="dark"
          style={{
            background: "transparent",
            color: "white",
            fontWeight: 500,
            border: 0,
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            padding: 16,
            borderTop: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <Button
            type="text"
            icon={<LogoutOutlined />}
            style={{ width: "100%", color: "white" }}
            onClick={() => onMenuClick && onMenuClick("logout")}
          >
            Logout
          </Button>
        </div>
      </Drawer>

      {/* Sider for desktop */}
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        onCollapse={onCollapse}
        breakpoint="lg"
        collapsedWidth={80}
        width={260}
        style={{
          minHeight: "100vh",
          background: "linear-gradient(180deg, #0d1566 0%, #1a237e 100%)",
          borderRight: "1px solid rgba(255,255,255,0.05)",
        }}
        className="hidden md:flex flex-col fixed left-0 top-0 z-40 h-screen shadow-2xl"
      >
        <div
          style={{
            height: 80,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderBottom: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          {/* <Avatar
            size={40}
            src="/wice-logo.png"
            className="bg-white shadow-lg border-2 border-wice-accent"
          /> */}
          {!collapsed && (
            <span style={{color: 'white', fontSize:'25px', fontWeight:'bold'}} className="ml-3 font-bold text-white text-lg tracking-wide">
              WICE LOGISTICS
            </span>
          )}
        </div>
        <Menu
          mode="inline"
          selectedKeys={[selectedKey]}
          openKeys={collapsed ? [] : openKeys}
          onOpenChange={handleOpenChange}
          onClick={handleMenuClick}
          items={
            collapsed
              ? menuItems.map((item) => ({
                  key: item.key,
                  icon: (
                    <Tooltip title={item.label} placement="right">
                      {item.icon}
                    </Tooltip>
                  ),
                }))
              : menuItems.map(renderMenuItem)
          }
          theme="dark"
          style={{
            background: "transparent",
            color: "white",
            fontWeight: 500,
            border: 0,
            flex: 1,
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            padding: 16,
            borderTop: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <Button
            type="text"
            icon={<LogoutOutlined />}
            style={{ width: "100%", color: "white" }}
            onClick={() => onMenuClick && onMenuClick("logout")}
          >
            {!collapsed && "Logout"}
          </Button>
        </div>
      </Sider>
    </>
  );
}