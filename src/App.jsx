import SeaImportQuotationsMenuPage from "./pages/SeaImportQuotationsMenuPage";
import React, { useState, useEffect } from "react";
const Register = React.lazy(() => import("./Register"));
import { useParams } from "react-router-dom";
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
  FileTextOutlined,
} from "@ant-design/icons";
import { Breadcrumb, Layout, theme } from "antd";
import Sidebar from "./Sidebar";
import SeaExportQuotationForm from "./components/SeaExportQuotationForm";
import SeaExportQuotationsList from "./components/SeaExportQuotationsList";
import SeaImportQuotationForm from "./components/SeaImportQuotationForm";
import SeaTriangleQuotationPage from "./pages/SeaTriangleQuotationPage";
import Quotations from "./pages/Quotations";
import QuotationPreviewPage from "./components/QuotationPreviewPage";
import SeaExportQuotationPreview from "./pages/SeaExportQuotationPreview";
import SeaTriangleQuotationMenuPage from "./pages/SeaTriangleQuotationMenuPage";
import SeaTriangleQuotationView from "./components/SeaTriangleQuotationView";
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
import axios from "axios";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useNavigate,
  Link,
  useLocation,
} from "react-router-dom";

const { Header, Content, Footer } = Layout;

function getItem(label, key, icon, children) {
  return {
    key,
    icon,
    children,
    label,
  };
}

// Removed Ant Design menu items, now handled by Sidebar

// Add the SeaTriangleQuotationViewWrapper component definition here (outside the main App component)
function SeaTriangleQuotationViewWrapper() {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [quotation, setQuotation] = useState(null);

  function handleDownload(id) {
    axios
      .get(`/api/sea-triangle-quotations/${id}/excel`, { responseType: "blob" })
      .then((res) => {
        const url = window.URL.createObjectURL(new Blob([res.data]));
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `SeaTriangleQuotation_${id}.xlsx`);
        document.body.appendChild(link);
        link.click();
        link.parentNode.removeChild(link);
      })
      .catch(() => alert("Failed to download Excel file."));
  }

  useEffect(() => {
    async function fetchQuotation() {
      setLoading(true);
      try {
        const res = await axios.get(`/api/sea-triangle-quotations/${id}`);
        setQuotation(res.data);
      } catch (err) {
        setQuotation(null);
      }
      setLoading(false);
    }
    fetchQuotation();
  }, [id]);

  if (loading) return <LoadingSpinner />;
  return (
    <SeaTriangleQuotationView
      quotation={quotation}
      onDownload={() => handleDownload(id)}
    />
  );
}

const App = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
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

    // Fetch user profile if authenticated
    if (token) {
      const fetchUser = async () => {
        try {
          const profile = await getProfile(token);
          setUser(profile);
        } catch (error) {
          console.error("Failed to fetch user profile:", error);
        }
      };
      fetchUser();
    }

    // Redirect to login if not authenticated and not on login/register pages
    if (!token && location.pathname !== "/login" && location.pathname !== "/register") {
      navigate("/login");
    }
  }, [location.pathname, navigate]);

  const handleMenuClick = (key) => {
    if (key === "logout") {
      clearToken();
      setAuthenticated(false);
      setUser(null);
      navigate("/login");
    }
  };

  // If not authenticated and not on login/register pages, show nothing (will redirect in useEffect)
  if (!authenticated && location.pathname !== "/login" && location.pathname !== "/register") {
    return null;
  }

  // If on login page and not authenticated
  if (location.pathname === "/login" && !authenticated) {
    return <Login onLoginSuccess={() => setAuthenticated(true)} />;
  }

  // If on register page and not authenticated
  if (location.pathname === "/register" && !authenticated) {
    return (
      <React.Suspense fallback={<LoadingSpinner />}>
        <Register onRegistered={() => navigate("/login")} />
      </React.Suspense>
    );
  }

  // Main app layout for authenticated users
  return (
    <Layout style={{ minHeight: "100vh" }}>
      {/* Drawer Sidebar trigger button */}
      <button
        className="fixed top-4 left-4 z-50 p-2 rounded bg-gray-800 text-white shadow-lg focus:outline-none md:hidden"
        onClick={() => setSidebarOpen(true)}
        aria-label="Open menu"
        style={{ display: sidebarOpen ? 'none' : 'block' }}
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" /></svg>
      </button>
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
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
              <Route path="/" element={<Home name={user?.name || "User"} />} />
              <Route
                path="/profile"
                element={<Profile onLogout={() => handleMenuClick("logout")} />}
              />
              {/* Sea */}
              <Route path="/sea-import" element={<SeaImportQuotationForm />} />
              <Route path="/sea-import-list" element={<SeaImportQuotationsMenuPage />} />
              <Route path="/sea-export" element={<SeaExportQuotationForm />} />
              <Route path="/sea-export-list" element={<SeaExportQuotationsList />} />
              <Route path="/sea-triangle" element={<SeaTriangleQuotationPage />} />
              <Route path="/sea-triangle-list" element={<SeaTriangleQuotationMenuPage />} />
              {/* Air */}
              <Route path="/air-import" element={<AirImportQuotationPage />} />
              <Route path="/air-import-list" element={<AirImportQuotationsList />} />
              <Route path="/air-export" element={<AirExportQuotationPage />} />
              <Route path="/air-export-list" element={<AirExportQuotationsList />} />
              <Route path="/air-triangle" element={<TriangleAirFreightQuotationPage />} />
              <Route path="/air-triangle-list" element={<TriangleAirFreightQuotationsList />} />
              <Route path="/quotations" element={<Quotations />} />
              <Route
                path="/sea-export-quotations/:id"
                element={<SeaExportQuotationPreview />}
              />
              <Route
                path="/sea-triangle-quotation/:id"
                element={<SeaTriangleQuotationViewWrapper />}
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
};

// Wrap App in Router for export
const AppWithRouter = () => (
  <Router>
    <App />
  </Router>
);

export default AppWithRouter;