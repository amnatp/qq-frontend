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
import { Breadcrumb, Layout, Menu, theme } from "antd";
import SeaExportQuotationForm from "./components/SeaExportQuotationForm";
import SeaExportQuotationsList from "./components/SeaExportQuotationsList";
import SeaImportQuotationForm from "./components/SeaImportQuotationForm";
import SeaTriangleQuotationPage from "./pages/SeaTriangleQuotationPage";
import Quotations from "./pages/Quotations";
import QuotationPreviewPage from "./components/QuotationPreviewPage";
import SeaExportQuotationPreview from "./pages/SeaExportQuotationPreview";
import SeaTriangleQuotationMenuPage from "./pages/SeaTriangleQuotationMenuPage";
import SeaTriangleQuotationView from "./components/SeaTriangleQuotationView";
import AirExportQuotationPage from "./pages/AirExportQuotationPage";
import AirExportQuotationsList from "./pages/AirExportQuotationsList";
import AirExportQuotationPreview from "./pages/AirExportQuotationPreview";
import AirImportQuotationPage from "./pages/AirImportQuotationPage";
import AirImportQuotationsList from "./pages/AirImportQuotationsList";
import AirImportQuotationPreview from "./pages/AirImportQuotationPreview";
import TriangleAirFreightQuotationPage from "./pages/TriangleAirFreightQuotationPage";
import TriangleAirFreightQuotationsList from "./pages/TriangleAirFreightQuotationsList";
import TriangleAirFreightQuotationPreview from "./pages/TriangleAirFreightQuotationPreview";
// (duplicate imports removed)
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useNavigate,
  Link,
  useLocation,
} from "react-router-dom";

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

  getItem("Forms", "forms", <FileTextOutlined />, [
    getItem("Sea Import Form", "sea-import-form", <ImportOutlined />),
    getItem("Sea Export Form", "sea-export-form", <ExportOutlined />),
    getItem("Sea Triangle Form", "sea-triangle-form", <SwapOutlined />),
    getItem("Air Import Form", "air-import-form", <ImportOutlined />),
    getItem("Air Export Form", "air-export-form", <ExportOutlined />),
    getItem("Air Triangle Form", "air-triangle-form", <SwapOutlined />),
  ]),

  getItem("Quotations", "quotations", <GlobalOutlined />, [
    getItem("Sea Import List", "sea-import-list", <ImportOutlined />),
    getItem("Sea Export List", "sea-export-list", <ExportOutlined />),
    getItem("Sea Triangle List", "sea-triangle-list", <SwapOutlined />),
    getItem("Air Import List", "air-import-list", <ImportOutlined />),
    getItem("Air Export List", "air-export-list", <ExportOutlined />),
    getItem("Air Triangle List", "air-triangle-list", <SwapOutlined />),
  ]),

  getItem("Profile", "profile", <UserOutlined />),

  getItem("Logout", "logout", <LogoutOutlined />),
];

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

  if (loading) return <div className="p-8 text-center">Loading...</div>;
  return (
    <SeaTriangleQuotationView
      quotation={quotation}
      onDownload={() => handleDownload(id)}
    />
  );
}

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
    // Allow unauthenticated access to /login and /register
    if (!token && location.pathname !== "/login" && location.pathname !== "/register") {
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
      // Forms
      "sea-import-form": "/sea-import",
      "sea-export-form": "/sea-export",
      "sea-triangle-form": "/sea-triangle",
      "air-import-form": "/air-import",
      "air-export-form": "/air-export",
      "air-triangle-form": "/air-triangle",
      // Lists/Quotations
      "sea-import-list": "/sea-import-list",
      "sea-export-list": "/sea-export-list",
      "sea-triangle-list": "/sea-triangle-list",
      "air-import-list": "/air-import-list",
      "air-export-list": "/air-export-list",
      "air-triangle-list": "/air-triangle-list",
      quotations: "/quotations",
    };
    if (keyToRoute[key]) {
      navigate(keyToRoute[key]);
    }
  };

  if (!authenticated && location.pathname === "/login") {
    return <Login onLoggedIn={() => navigate("/")} />;
  }
  if (!authenticated && location.pathname === "/register") {
    return (
      <React.Suspense fallback={<div>Loading...</div>}>
        <Register onRegistered={() => navigate("/login")} />
      </React.Suspense>
    );
  }
  if (!authenticated) return null;

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider collapsible collapsed={collapsed} onCollapse={setCollapsed}>
        <div className="demo-logo-vertical" />
        <Menu
          theme="dark"
          selectedKeys={[
            location.pathname === "/"
              ? "home"
              : location.pathname.replace("/", ""),
          ]} // crude mapping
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
              <Route path="/register" element={<React.Suspense fallback={<div>Loading...</div>}><Register onRegistered={() => navigate("/login")} /></React.Suspense>} />
              <Route path="/" element={<Home name={user?.name || "User"} />} />
              <Route
                path="/profile"
                element={<Profile onLogout={handleMenuClick} />}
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
              <Route path="/air-export" element={<AirExportQuotationPage />} />
              <Route
                path="/air-export-list"
                element={<AirExportQuotationsList />}
              />
              <Route
                path="/air-export-quotations/:id"
                element={<AirExportQuotationPreview />}
              />
              <Route path="/air-import" element={<AirImportQuotationPage />} />
              <Route
                path="/air-import-list"
                element={<AirImportQuotationsList />}
              />
              <Route
                path="/air-import-quotations/:id"
                element={<AirImportQuotationPreview />}
              />
              <Route
                path="/air-triangle"
                element={<TriangleAirFreightQuotationPage />}
              />
              <Route
                path="/air-triangle-list"
                element={<TriangleAirFreightQuotationsList />}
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
