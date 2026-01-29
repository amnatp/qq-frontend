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
import { BrowserRouter as Router, Routes, Route, useNavigate, Link, useLocation } from "react-router-dom";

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
  const [user, setUser] = useState(null);
  const [authenticated, setAuthenticated] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const token = getToken();
    setAuthenticated(!!token);
    if (!token && location.pathname !== "/login") {
      navigate("/login");
    }
    if (token) {
      getProfile(token).then((profile) => {
        if (profile && !profile.error) setUser(profile);
      });
    }
    // eslint-disable-next-line
  }, []);

  const handleMenuClick = ({ key }) => {
    if (key === "logout") {
      clearToken();
      window.location.reload();
      return;
    }
    // Map menu keys to routes
    const keyToRoute = {
      home: "/",
      profile: "/profile",
      "sea-export": "/sea-export",
      "sea-export-list": "/sea-export-list",
      "sea-import": "/sea-import",
      "sea-triangle": "/sea-triangle",
      quotations: "/quotations",
    };
    if (keyToRoute[key]) {
      navigate(keyToRoute[key]);
    }
  };

  if (!authenticated && location.pathname === "/login") {
    return <Login onLoggedIn={() => navigate("/")} />;
  }
  if (!authenticated) return null;

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider collapsible collapsed={collapsed} onCollapse={setCollapsed}>
        <div className="demo-logo-vertical" />
        <Menu
          theme="dark"
          selectedKeys={[location.pathname === "/" ? "home" : location.pathname.replace("/", "")]} // crude mapping
          mode="inline"
          items={items}
          onClick={handleMenuClick}
        />
      </Sider>
      <Layout>
        <Content style={{ margin: "0 16px" }}>
          {/* Breadcrumb can be improved to use location.pathname */}
          <div
            style={{
              minHeight: 360,
              background: colorBgContainer,
              borderRadius: borderRadiusLG,
            }}
          >
            <Routes>
              <Route path="/" element={<Home name={user?.name || "User"} />} />
              <Route path="/profile" element={<Profile onLogout={handleMenuClick} />} />
              <Route path="/sea-export" element={<SeaExportQuotationForm />} />
              <Route path="/sea-export-list" element={<SeaExportQuotationsList />} />
              <Route path="/sea-import" element={<SeaImportQuotationForm />} />
              <Route path="/sea-triangle" element={<SeaTriangleQuotationPage />} />
              <Route path="/quotations" element={<Quotations />} />
              <Route path="/sea-export-quotations/:id" element={<SeaExportQuotationPreview />} />
              {/* Add more routes as needed */}
            </Routes>
          </div>
        </Content>
        <Footer style={{ textAlign: "center" }}>
          Wice Logistics ©{new Date().getFullYear()}
        </Footer>
      </Layout>
    </Layout>
  );
};

// Wrap App in Router for export
const AppWithRouter = () => (
  <Router>
    <App />
  </Router>
);
export default AppWithRouter;
