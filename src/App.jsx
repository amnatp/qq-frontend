import React, { useState, useEffect } from "react";
import { getToken } from "./auth";
import { clearToken } from "./auth";
import Login from "./Login";
import Home from "./Home";
import Profile from "./Profile";
import { getProfile } from "./api";
import {
  HomeOutlined,
  UserOutlined,
  LogoutOutlined,
  CloudOutlined,
  GlobalOutlined,
  ImportOutlined,
  ExportOutlined,
  SwapOutlined,
  FileTextOutlined
} from "@ant-design/icons";
import { Breadcrumb, Layout, Menu, theme } from "antd";
import SeaExportQuotationForm from "./components/SeaExportQuotationForm";
import SeaExportQuotationsList from "./components/SeaExportQuotationsList";
import SeaImportQuotationForm from "./components/SeaImportQuotationForm";
import SeaTriangleQuotationPage from "./pages/SeaTriangleQuotationPage";
import Quotations from "./pages/Quotations";
import QuotationPreviewPage from "./components/QuotationPreviewPage";
import SeaExportQuotationPreview from "./pages/SeaExportQuotationPreview";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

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
  getItem("Home", "home", <HomeOutlined />),

  getItem("Air", "air", <CloudOutlined />, [
    getItem("Import", "air-import", <ImportOutlined />),
    getItem("Export", "air-export", <ExportOutlined />),
    getItem("Triangle", "air-triangle", <SwapOutlined />),
  ]),

  getItem("Sea", "sea", <GlobalOutlined />, [
    getItem("Import", "sea-import", <ImportOutlined />),
    getItem("Export", "sea-export", <ExportOutlined />),
    getItem("Triangle", "sea-triangle", <SwapOutlined />),
  ]),
  // getItem("Quotations", "quotations", <FileTextOutlined  />),

  getItem("Quotations", "quotations", <GlobalOutlined />, [
    getItem("Sea Import", "sea-import", <ImportOutlined />),
    getItem("Sea Export", "sea-export-list", <ExportOutlined />),
    getItem("Sea Triangle", "sea-triangle", <SwapOutlined />),
  ]),

  getItem("Profile", "profile", <UserOutlined />),

  getItem("Logout", "logout", <LogoutOutlined />),
];

const App = () => {
  const [collapsed, setCollapsed] = useState(false);
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  // Track selected menu key for navigation
  const [selectedKey, setSelectedKey] = useState("home");
  const [previewRoute, setPreviewRoute] = useState(null);
  const [user, setUser] = useState(null);

  // Auth check
  const [authenticated, setAuthenticated] = useState(false);
  useEffect(() => {
    const token = getToken();
    setAuthenticated(!!token);
    if (!token && window.location.pathname !== "/login") {
      window.location.href = "/login";
    }
    if (token) {
      getProfile(token).then((profile) => {
        if (profile && !profile.error) setUser(profile);
      });
    }
  }, []);

  const handleMenuClick = ({ key }) => {
    if (key === "logout") {
      clearToken();
      window.location.reload();
      return;
    }
    setPreviewRoute(null);
    setSelectedKey(key);
  };

  // Listen for preview route (simple hash-based routing for preview)
  useEffect(() => {
    const onHashChange = () => {
      const match = window.location.hash.match(/^#\/quotations\/(export|import|triangle)\/([\w\d]+)/);
      if (match) {
        setPreviewRoute({ type: match[1], id: match[2] });
      } else {
        setPreviewRoute(null);
      }
    };
    window.addEventListener("hashchange", onHashChange);
    onHashChange();
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  // If not authenticated and on /login, show Login page
  if (!authenticated && window.location.pathname === "/login") {
    return <Login onLoggedIn={() => (window.location.href = "/")} />;
  }
  // If not authenticated and not on /login, block rendering (redirect will happen)
  if (!authenticated) return null;

  // Breadcrumb mapping
  const breadcrumbMap = {
    home: [{ title: "Home" }],
    profile: [{ title: "Profile" }],
    dashboard: [{ title: "Dashboard" }],
    documents: [{ title: "Documents" }],
    "sea-export": [
      { title: "Home" },
      { title: "Sea Export Quotation Form" }
    ],
  };

  return (
    <Router>
      <Layout style={{ minHeight: "100vh" }}>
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
          <Content style={{ margin: "0 16px" }}>
            <Breadcrumb
              separator={
                <span
                  style={{
                    color: "#fff",
                    fontWeight: 700,
                    fontSize: 18,
                    margin: "0 8px",
                  }}
                >
                  {">"}
                </span>
              }
              style={{
                margin: "16px 0",
                color: "white",
                background: "linear-gradient(90deg, #0ea5e9 0%, #2563eb 100%)",
                padding: "12px 18px",
                borderRadius: "14px",
                fontSize: "18px",
                fontWeight: 600,
                boxShadow: "0 2px 12px 0 rgba(14,165,233,0.10)",
                letterSpacing: "0.5px",
                width: "100%",
                border: "1px solid #2563eb",
              }}
              itemRender={(route, params, routes, paths) => (
                <span
                  style={{ color: "#fff", textShadow: "0 1px 4px #2563eb22" }}
                >
                  {route.title}
                </span>
              )}
              items={breadcrumbMap[selectedKey] || []}
            />
            <div
              style={{
                minHeight: 360,
                background: colorBgContainer,
                borderRadius: borderRadiusLG,
              }}
            >
              <Routes>
                <Route path="/sea-export-quotations/:id" element={<SeaExportQuotationPreview />} />
              </Routes>
              {/* Conditional rendering OUTSIDE <Routes> */}
              {!window.location.pathname.startsWith("/sea-export-quotations/") && (
                previewRoute ? (
                  <QuotationPreviewPage type={previewRoute.type} id={previewRoute.id} />
                ) : (
                  <>
                    {selectedKey === "home" && <Home name={user?.name || "User"} />}
                    {selectedKey === "profile" && (
                      <Profile onLogout={handleMenuClick} />
                    )}
                    {selectedKey === "dashboard" && (
                      <div>Dashboard content coming soon.</div>
                    )}
                    {selectedKey === "documents" && (
                      <div>Documents page coming soon.</div>
                    )}
                    {selectedKey === "sea-export" && <SeaExportQuotationForm />}
                    {selectedKey === "sea-export-list" && <SeaExportQuotationsList />}
                    {selectedKey === "sea-import" && <SeaImportQuotationForm />}
                    {selectedKey === "sea-triangle" && <SeaTriangleQuotationPage />}
                    {selectedKey === "quotations" && <Quotations />}
                  </>
                )
              )}
            </div>
          </Content>
          <Footer style={{ textAlign: "center" }}>
            Wice Logistics ©{new Date().getFullYear()}
          </Footer>
        </Layout>
      </Layout>
    </Router>
  );
};

export default App;
