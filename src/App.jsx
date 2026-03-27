import SeaImportQuotationsMenuPage from "./pages/SeaImportQuotationsMenuPage";
import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { getToken, clearToken, setupAuthFetchInterceptor } from "./auth";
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
  FileTextOutlined,
} from "@ant-design/icons";
import { Breadcrumb, Layout, theme, Avatar } from "antd";
import Sidebar from "./Sidebar";
import SeaExportQuotationForm from "./components/SeaExportQuotationForm";
import SeaExportQuotationsList from "./components/SeaExportQuotationsList";
import SeaImportQuotationForm from "./components/SeaImportQuotationForm";
import SeaImportQuotationPreview from "./pages/SeaImportQuotationPreview";
import SeaTriangleQuotationPage from "./pages/SeaTriangleQuotationPage";
import Quotations from "./pages/Quotations";
import QuotationPreviewPage from "./components/QuotationPreviewPage";
import SeaExportQuotationPreview from "./pages/SeaExportQuotationPreview";
import SeaTriangleQuotationMenuPage from "./pages/SeaTriangleQuotationMenuPage";
import SeaTriangleQuotationPreview from "./pages/SeaTriangleQuotationPreview";
import LoadingSpinner from "./components/LoadingSpinner";
import AirExportQuotationPage from "./pages/AirExportQuotationPage";
import AirExportQuotationsList from "./pages/AirExportQuotationsList";
import AirExportQuotationPreview from "./pages/AirExportQuotationPreview";
import AirImportQuotationPage from "./pages/AirImportQuotationPage";
import AirImportQuotationsList from "./pages/AirImportQuotationsList";
import AirImportQuotationPreview from "./pages/AirImportQuotationPreview";
import TriangleAirFreightQuotationPage from "./pages/TriangleAirFreightQuotationPage";
import TriangleAirFreightQuotationsList from "./pages/TriangleAirFreightQuotationsList";
import TriangleAirFreightQuotationPreview from "./pages/TriangleAirFreightQuotationPreview";
import PendingApproval from "./pages/PendingApproval";
import CreateUser from "./pages/CreateUser";
import Inquiries from "./pages/Inquiries";
import Reports from "./pages/Reports";
import { restorePreviewRouteFromQuery } from "./utils/previewRoute";
import axios from "axios";
import {
  HashRouter as Router,
  Routes,
  Route,
  useNavigate,
  Link,
  useLocation,
  Navigate,
} from "react-router-dom";

const { Header, Content, Footer } = Layout;

restorePreviewRouteFromQuery();

// Protected Route Component
function ProtectedRoute({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchProfile() {
      const token = getToken();
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }
      try {
        const profile = await getProfile(token);
        setUser(profile);
      } catch (err) {
        clearToken();
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, []);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

// Main Layout for authenticated users
function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  useEffect(() => {
    async function fetchProfile() {
      const token = getToken();
      if (!token) {
        setUser(null);
        setLoading(false);
        navigate("/login", { replace: true });
        return;
      }
      try {
        const profile = await getProfile(token);
        setUser(profile);
      } catch (err) {
        clearToken();
        setUser(null);
        navigate("/login", { replace: true });
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, [navigate]);

  const handleMenuClick = (key) => {
    if (key === "logout") {
      clearToken();
      navigate("/login");
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!user) return <LoadingSpinner />;

  return (
    <Layout style={{ minHeight: "100vh" }}>
      {/* Header Menu only for authenticated users */}
      <Header
        style={{
          padding: "0 16px",
          background: "#1A2233",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          position: "sticky",
          top: 0,
          zIndex: 100,
          height: "60px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <button
            className="md:hidden"
            style={{
              background: "#212529",
              border: "none",
              borderRadius: 8,
              width: 40,
              height: 40,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              fontSize: 22,
              marginRight: 8,
              boxShadow: "0 2px 8px rgba(0,0,0,0.10)",
              cursor: "pointer",
            }}
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
          <img
            src="/logo.png"
            alt="WICE Logo"
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              background: "#fff",
              objectFit: "contain",
              marginRight: 12,
            }}
          />
          {/* <span
            style={{
              color: "#fff",
              fontWeight: 700,
              fontSize: 18,
              letterSpacing: 1,
            }}
          >
            WICE
          </span> */}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {/* <Avatar
            style={{
              background: "#667eea",
              color: "#fff",
              fontWeight: 600,
            }}
          >
            {user?.name ? user.name[0].toUpperCase() : "U"}
          </Avatar> */}
          <span style={{ color: "#fff", fontWeight: 500, fontSize: 16 }}>
            Hello{user?.name ? `, ${user.name}` : ""}
          </span>
        </div>
      </Header>
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} user={user} />
      <Layout>
        <Content style={{ margin: "0 16px" }}>
          <div
            style={{
              minHeight: 360,
              background: colorBgContainer,
              borderRadius: borderRadiusLG,
            }}
          >
            <Routes>
              <Route
                path="/"
                element={
                  <Home
                    name={user?.name || "User"}
                    userRole={user?.userRole || ""}
                    userTeam={user?.userTeam || ""}
                  />
                }
              />
              <Route
                path="/profile"
                element={<Profile onLogout={() => handleMenuClick("logout")} />}
              />
              {/* Sea */}
              <Route path="/sea-import" element={<SeaImportQuotationForm />} />
              <Route path="/sea-import/:id/edit" element={<SeaImportQuotationForm />} />
              <Route
                path="/sea-import-list"
                element={<SeaImportQuotationsMenuPage />}
              />
              <Route path="/sea-export" element={<SeaExportQuotationForm />} />
              <Route path="/sea-export/:id/edit" element={<SeaExportQuotationForm />} />
              <Route
                path="/sea-export-list"
                element={<SeaExportQuotationsList />}
              />
              <Route
                path="/sea-triangle"
                element={<SeaTriangleQuotationPage />}
              />
              <Route
                path="/sea-triangle/:id/edit"
                element={<SeaTriangleQuotationPage />}
              />
              <Route
                path="/sea-triangle-list"
                element={<SeaTriangleQuotationMenuPage />}
              />
              {/* Air */}
              <Route path="/air-import" element={<AirImportQuotationPage />} />
              <Route path="/air-import/:id/edit" element={<AirImportQuotationPage />} />
              <Route
                path="/air-import-list"
                element={<AirImportQuotationsList />}
              />
              <Route path="/air-export" element={<AirExportQuotationPage />} />
              <Route path="/air-export/:id/edit" element={<AirExportQuotationPage />} />
              <Route
                path="/air-export-list"
                element={<AirExportQuotationsList />}
              />
              <Route
                path="/air-triangle"
                element={<TriangleAirFreightQuotationPage />}
              />
              <Route
                path="/air-triangle/:id/edit"
                element={<TriangleAirFreightQuotationPage />}
              />
              <Route
                path="/air-triangle-list"
                element={<TriangleAirFreightQuotationsList />}
              />
              <Route path="/quotations" element={<Quotations />} />
              <Route path="/reports" element={<Reports user={user} />} />
              <Route path="/pending-approval" element={<PendingApproval />} />
              <Route
                path="/create-user"
                element={<CreateUser currentUser={user} />}
              />
              <Route path="/inquiries" element={<Inquiries />} />
              <Route
                path="/register"
                element={<CreateUser currentUser={user} />}
              />
              <Route
                path="/sea-export-quotations/:id"
                element={<SeaExportQuotationPreview />}
              />
              <Route
                path="/sea-import-quotations/:id"
                element={<SeaImportQuotationPreview />}
              />
              <Route
                path="/sea-triangle-quotation/:id"
                element={<SeaTriangleQuotationPreview />}
              />
              <Route
                path="/sea-triangle-quotations/:id"
                element={<SeaTriangleQuotationPreview />}
              />
              <Route
                path="/air-export-quotations/:id"
                element={<AirExportQuotationPreview />}
              />
              <Route
                path="/air-import-quotations/:id"
                element={<AirImportQuotationPreview />}
              />
              <Route
                path="/air-triangle-quotations/:id"
                element={<TriangleAirFreightQuotationPreview />}
              />
            </Routes>
          </div>
        </Content>
        <Footer style={{ textAlign: "center" }}>
          Wice Logistics ©{new Date().getFullYear()}
        </Footer>
      </Layout>
    </Layout>
  );
}

// Main app component
function App() {
  useEffect(() => {
    return setupAuthFetchInterceptor();
  }, []);

  useEffect(() => {
    const handler = (event) => {
      const target = event.target;
      if (!target || !target.tagName) return;
      const tag = String(target.tagName).toLowerCase();
      if (tag === "input") {
        const type = String(target.type || "").toLowerCase();
        if (type === "password" || type === "file") return;
      }
      if (tag !== "input" && tag !== "textarea" && tag !== "select") return;
      const value = target.value ?? "";
      const text = String(value).trim();
      if (!text) {
        if (target.hasAttribute("title")) target.removeAttribute("title");
        return;
      }
      if (target.getAttribute("title") !== text) {
        target.setAttribute("title", text);
      }
    };
    document.addEventListener("mouseover", handler, true);
    return () => {
      document.removeEventListener("mouseover", handler, true);
    };
  }, []);

  useEffect(() => {
    const handler = (event) => {
      const target = event.target;
      if (!target || !target.tagName) return;
      if (String(target.tagName).toLowerCase() !== "input") return;
      if (String(target.type || "").toLowerCase() !== "number") return;
      const raw = String(target.value || "");
      let normalized = "";
      let seenDot = false;
      for (const ch of raw) {
        if (ch >= "0" && ch <= "9") {
          normalized += ch;
        } else if (ch === "." && !seenDot) {
          normalized += ch;
          seenDot = true;
        }
      }
      if (normalized !== raw) {
        target.value = normalized;
      }
    };
    document.addEventListener("input", handler, true);
    return () => {
      document.removeEventListener("input", handler, true);
    };
  }, []);

  return (
    <Routes>
      {/* Public routes (no authentication required) */}
      <Route path="/login" element={<Login />} />

      {/* Protected routes (authentication required) */}
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

// Wrap App in Router for export
const AppWithRouter = () => (
  <Router>
    <App />
  </Router>
);

export default AppWithRouter;
