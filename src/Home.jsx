import React, { useState, useEffect } from "react";
import { Typography, Card, Row, Col, Divider, Alert } from "antd";
import { useNavigate } from "react-router-dom";
import {
  RocketOutlined,
  CloudOutlined,
  GlobalOutlined,
  ThunderboltOutlined,
  ContainerOutlined,
  CarOutlined,
} from "@ant-design/icons";
import { getToken } from "./auth";
import LoadingSpinner from "./components/LoadingSpinner";
import { isSuperAdminTeam } from "./utils/access";

const { Title, Text } = Typography;

// WICE Logistics color palette
const COLORS = {
  primary: "#1E40AF", // Deep blue - primary brand color
  secondary: "#3B82F6", // Bright blue
  accent: "#10B981", // Emerald green
  background: "#F8FAFC", // Light gray background
  cardBg: "#FFFFFF",
  textPrimary: "#1E293B",
  textSecondary: "#64748B",
  success: "#059669",
  warning: "#F59E0B",
  danger: "#DC2626",
};

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';
const API_CONFIG = {
  airExport: `${API_URL}/api/air-export-quotations`,
  airImport: `${API_URL}/api/air-import-quotations`,
  airTriangle: `${API_URL}/api/air-triangle-quotations`,
  seaTriangle: `${API_URL}/api/sea-triangle-quotations?type=TRIANGLE`,
  seaExport: `${API_URL}/api/quotations?type=EXPORT`,
  seaImport: `${API_URL}/api/sea-import-quotations?type=IMPORT`,
};

// Helper function to get token
// const getToken = () => {
//   return localStorage.getItem("token");
// };

export default function Home({ name, userRole = "", userTeam = "" }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [counts, setCounts] = useState({
    seaExport: 0,
    seaImport: 0,
    seaTriangle: 0,
    airExport: 0,
    airImport: 0,
    airTriangle: 0,
  });
  const navigate = useNavigate();

  const fetchCount = async (endpoint, key) => {
    try {
      const token = getToken();
      const res = await fetch(endpoint, {
        method: "GET", // Changed from POST to GET
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!res.ok) {
        throw new Error(`Failed to fetch ${key}: ${res.status} ${res.statusText}`);
      }

      const data = await res.json();

      // Count the number of items based on API response structure
      let count = 0;

      if (Array.isArray(data)) {
        count = data.length;
      } else if (data.data && Array.isArray(data.data)) {
        count = data.data.length;
      } else if (data.quotations && Array.isArray(data.quotations)) {
        count = data.quotations.length;
      } else if (data.results && Array.isArray(data.results)) {
        count = data.results.length;
      } else if (typeof data === "object" && data !== null) {
        // If it's an object, try to find the first array value
        const values = Object.values(data);
        for (const value of values) {
          if (Array.isArray(value)) {
            count = value.length;
            break;
          }
        }
      }

      return { key, count, success: true };
    } catch (err) {
      console.error(`Error fetching ${key}:`, err);
      return { key, count: 0, success: false, error: err.message };
    }
  };

  useEffect(() => {
    const fetchAllData = async () => {
      setLoading(true);
      setError(null);

      try {
        // Create promises for all API calls
        const fetchPromises = Object.entries(API_CONFIG).map(([key, endpoint]) =>
          fetchCount(endpoint, key)
        );

        // Wait for all API calls to complete
        const results = await Promise.all(fetchPromises);

        // Update counts state
        const newCounts = { ...counts };
        const errors = [];

        results.forEach((result) => {
          if (result.success) {
            newCounts[result.key] = result.count;
          } else {
            newCounts[result.key] = 0;
            errors.push(`${result.key}: ${result.error}`);
          }
        });

        setCounts(newCounts);

        // Show warning if some API calls failed
        if (errors.length > 0 && errors.length < Object.keys(API_CONFIG).length) {
          console.warn("Some API calls failed:", errors);
        } else if (errors.length === Object.keys(API_CONFIG).length) {
          setError("Failed to load dashboard data. Please check your connection and try again.");
        }
      } catch (err) {
        setError("Failed to load dashboard data. Please try again.");
        console.error("Dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();

    // Refresh data every 30 seconds
    const interval = setInterval(fetchAllData, 30000);
    return () => clearInterval(interval);
  }, []);

  const normalizedRole = (userRole || "").trim();
  const isSales = normalizedRole === "Sales";
  const managerRoles = new Set(["SalesManager", "MarketingManager", "SeniorManager", "GeneralManager"]);
  const isManager = managerRoles.has(normalizedRole);
  const isSuperAdminLike = normalizedRole === "SuperAdmin" || isSuperAdminTeam(userTeam);
  const dashboardTitle = isSuperAdminLike
    ? "All Quotations"
    : isManager
      ? "Your Team Quotations"
      : "Your Quotations";

  const cards = [
    {
      key: "seaExport",
      label: "Sea Export",
      count: counts.seaExport,
      icon: <ContainerOutlined style={{ fontSize: 28 }} />,
      route: isSales || isManager || isSuperAdminLike ? "/quotations" : "/sea-export-list",
      color: "#3B82F6",
      gradient: "linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)",
    },
    {
      key: "seaImport",
      label: "Sea Import",
      count: counts.seaImport,
      icon: <CarOutlined style={{ fontSize: 28 }} />,
      route: isSales || isManager || isSuperAdminLike ? "/quotations" : "/sea-import-list",
      color: "#2563EB",
      gradient: "linear-gradient(135deg, #2563EB 0%, #1E40AF 100%)",
    },
    {
      key: "seaTriangle",
      label: "Sea Triangle",
      count: counts.seaTriangle,
      icon: <GlobalOutlined style={{ fontSize: 28 }} />,
      route: isSales || isManager || isSuperAdminLike ? "/quotations" : "/sea-triangle-list",
      color: "#1D4ED8",
      gradient: "linear-gradient(135deg, #1D4ED8 0%, #1E3A8A 100%)",
    },
    {
      key: "airExport",
      label: "Air Export",
      count: counts.airExport,
      icon: <RocketOutlined style={{ fontSize: 28 }} />,
      route: isSales || isManager || isSuperAdminLike ? "/quotations" : "/air-export-list",
      color: "#10B981",
      gradient: "linear-gradient(135deg, #10B981 0%, #059669 100%)",
    },
    {
      key: "airImport",
      label: "Air Import",
      count: counts.airImport,
      icon: <CloudOutlined style={{ fontSize: 28 }} />,
      route: isSales || isManager || isSuperAdminLike ? "/quotations" : "/air-import-list",
      color: "#059669",
      gradient: "linear-gradient(135deg, #059669 0%, #047857 100%)",
    },
    {
      key: "airTriangle",
      label: "Air Triangle",
      count: counts.airTriangle,
      icon: <ThunderboltOutlined style={{ fontSize: 28 }} />,
      route: isSales || isManager || isSuperAdminLike ? "/quotations" : "/air-triangle-list",
      color: "#7C3AED",
      gradient: "linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%)",
    },
  ];

  const handleCardClick = (route) => {
    navigate(route);
  };

  // Calculate total count
  const totalCount = Object.values(counts).reduce((sum, count) => sum + count, 0);

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "24px",
        background: COLORS.background,
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      {/* Header */}
      <div
        style={{
          maxWidth: 1200,
          margin: "0 auto 32px auto",
          padding: "32px",
          background: COLORS.cardBg,
          borderRadius: "20px",
          boxShadow: "0 4px 20px rgba(30, 64, 175, 0.06)",
          border: "1px solid rgba(30, 64, 175, 0.08)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "12px" }}>
          <div
            style={{
              width: "48px",
              height: "48px",
              background: COLORS.primary,
              borderRadius: "12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <GlobalOutlined style={{ fontSize: "24px", color: "#FFFFFF" }} />
          </div>
          <div>
            <Title
              level={2}
              style={{
                color: COLORS.primary,
                margin: 0,
                fontWeight: 700,
                fontSize: "28px",
                letterSpacing: "-0.5px",
              }}
            >
              Welcome, {name || "Sam"}!
            </Title>
            <Text
              style={{
                fontSize: "16px",
                color: COLORS.textSecondary,
                fontWeight: 500,
              }}
            >
              Quotation - WICE Logistics
            </Text>
          </div>
        </div>

        <div
          style={{
            marginTop: "20px",
            padding: "16px",
            background: "linear-gradient(90deg, #F0F9FF 0%, #FEFCE8 100%)",
            borderRadius: "12px",
            border: "1px solid rgba(59, 130, 246, 0.1)",
          }}
        >
          <Text style={{ color: COLORS.textSecondary, fontSize: "14px" }}>
            Real-time overview of all your quotations across different logistics modes
          </Text>
        </div>
      </div>

      {/* Dashboard Section */}
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "32px",
          }}
        >
          <Title
            level={3}
            style={{
              color: COLORS.textPrimary,
              margin: 0,
              fontWeight: 600,
              fontSize: "22px",
            }}
          >
            {dashboardTitle}
          </Title>
          <Text
            style={{
              color: COLORS.textSecondary,
              fontSize: "14px",
              fontWeight: 500,
            }}
          >
            Total: {totalCount} quotations
          </Text>
        </div>

        {error && (
          <Alert
            message="Error"
            description={error}
            type="error"
            showIcon
            style={{ marginBottom: "24px", borderRadius: "12px" }}
            action={
              <button
                onClick={() => window.location.reload()}
                style={{
                  background: COLORS.primary,
                  color: "white",
                  border: "none",
                  padding: "8px 16px",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontSize: "14px",
                }}
              >
                Retry
              </button>
            }
          />
        )}

        {loading ? (
          <div style={{ textAlign: "center", padding: "80px 0" }}>
            <LoadingSpinner />
            <Text style={{ display: "block", marginTop: "16px", color: COLORS.textSecondary }}>
              Loading dashboard data...
            </Text>
          </div>
        ) : (
          <>
            <Row gutter={[24, 24]}>
              {cards.map((card) => (
                <Col key={card.key} xs={24} sm={12} md={8} lg={8} xl={6}>
                  <Card
                    hoverable
                    bordered={false}
                    onClick={() => handleCardClick(card.route)}
                    style={{
                      borderRadius: "16px",
                      background: COLORS.cardBg,
                      boxShadow: "0 2px 12px rgba(30, 64, 175, 0.08)",
                      transition: "all 0.3s ease",
                      height: "100%",
                      border: "1px solid rgba(30, 64, 175, 0.06)",
                      cursor: "pointer",
                    }}
                    bodyStyle={{
                      padding: "24px",
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginBottom: "20px",
                      }}
                    >
                      <div
                        style={{
                          width: "56px",
                          height: "56px",
                          background: card.gradient,
                          borderRadius: "14px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          boxShadow: `0 4px 12px ${card.color}40`,
                        }}
                      >
                        {React.cloneElement(card.icon, {
                          style: { ...card.icon.props.style, color: "#FFFFFF" }
                        })}
                      </div>
                      <div
                        style={{
                          fontSize: "32px",
                          fontWeight: 700,
                          color: COLORS.textPrimary,
                          lineHeight: 1,
                        }}
                      >
                        {card.count}
                      </div>
                    </div>

                    <Text
                      style={{
                        fontSize: "18px",
                        fontWeight: 600,
                        color: COLORS.textPrimary,
                        marginBottom: "8px",
                      }}
                    >
                      {card.label}
                    </Text>

                    <Text
                      style={{
                        fontSize: "14px",
                        color: COLORS.textSecondary,
                        marginBottom: "20px",
                      }}
                    >
                      Click to view all quotations
                    </Text>

                    <div style={{ marginTop: "auto", display: "flex", alignItems: "center" }}>
                      <div
                        style={{
                          height: "4px",
                          background: card.gradient,
                          borderRadius: "2px",
                          flex: 1,
                          marginRight: "12px",
                        }}
                      />
                      <div
                        style={{
                          fontSize: "12px",
                          fontWeight: 600,
                          color: card.color,
                          padding: "4px 12px",
                          background: `${card.color}10`,
                          borderRadius: "20px",
                        }}
                      >
                        View →
                      </div>
                    </div>
                  </Card>
                </Col>
              ))}
            </Row>


          </>
        )}
      </div>
    </div>
  );
}
