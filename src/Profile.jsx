import React, { useState, useEffect } from "react";
import {
  Card,
  Avatar,
  Form,
  Input,
  Button,
  message,
  Typography,
  Row,
  Col,
  Divider,
  Spin,
  Layout,
} from "antd";
import {
  UserOutlined,
  MailOutlined,
  TeamOutlined,
  LockOutlined,
  LogoutOutlined,
} from "@ant-design/icons";

import { getProfile, updatePassword } from "./api";
import { getToken, clearToken } from "./auth";

const { Title, Text } = Typography;
const { Content } = Layout;

// Wice Logistics color scheme
const WICE_COLORS = {
  primary: "#1e3a8a", // Dark blue
  secondary: "#0ea5e9", // Light blue
  accent: "#f97316", // Orange
  background: "#f8fafc", // Light gray background
  cardBg: "#ffffff",
  textDark: "#1e293b",
  textLight: "#64748b",
};

// Wice Logistics font
const WICE_FONT =
  "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

const avatarUrl =
  "https://ui-avatars.com/api/?background=0ea5e9&color=fff&name=User&bold=true";

export default function Profile({ onLogout }) {
  const [profile, setProfile] = useState(null);
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  async function fetchProfile() {
    setLoading(true);
    try {
      const profileData = await getProfile(getToken());
      setProfile(profileData);
    } catch (error) {
      message.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  }

  async function handlePasswordUpdate(values) {
    setPasswordLoading(true);
    try {
      const res = await updatePassword(getToken(), values.newPassword);
      message.success(res.message || "Password updated successfully!");
      form.resetFields();
    } catch (error) {
      message.error(error.error || "Failed to update password");
    } finally {
      setPasswordLoading(false);
    }
  }

  function handleLogout() {
    clearToken();
    onLogout();
    message.success("Logged out successfully");
  }

  const cardStyle = {
    borderRadius: "12px",
    boxShadow: "0 4px 20px rgba(0, 0, 0, 0.08)",
    border: "1px solid #e2e8f0",
    fontFamily: WICE_FONT,
  };

  const titleStyle = {
    color: WICE_COLORS.primary,
    fontFamily: WICE_FONT,
    fontWeight: 600,
  };

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "60vh",
        }}
      >
        <Spin size="large" />
      </div>
    );
  }

  return (
    <Layout
      style={{
        minHeight: "100vh",
        backgroundColor: WICE_COLORS.background,
        fontFamily: WICE_FONT,
      }}
    >
      <Content style={{ padding: "40px 20px" }}>
        <Row justify="center">
          <Col span={24}>
            <Card
              style={{
                ...cardStyle,
                width: "100%",
                maxWidth: "100%",
                margin: "0 auto",
              }}
            >
              <div style={{ textAlign: "center", marginBottom: 40 }}>
                <Avatar
                  size={120}
                  src={avatarUrl}
                  style={{
                    border: `4px solid ${WICE_COLORS.secondary}`,
                    marginBottom: 20,
                  }}
                />
                <Title level={2} style={titleStyle}>
                  {profile?.name || "User Profile"}
                </Title>
                <Text style={{ color: WICE_COLORS.textLight, fontSize: 16 }}>
                  Employee Profile
                </Text>
              </div>

              <Divider>
                <TeamOutlined style={{ color: WICE_COLORS.secondary }} />
                <span style={{ marginLeft: 8, color: WICE_COLORS.primary }}>
                  Professional Information
                </span>
              </Divider>

              <Row gutter={[32, 24]} style={{ marginBottom: 40 }}>
                <Col xs={24} md={12}>
                  <Card.Grid
                    style={{
                      width: "100%",
                      textAlign: "center",
                      boxShadow: "none",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                    }}
                  >
                    <MailOutlined
                      style={{
                        fontSize: 32,
                        color: WICE_COLORS.secondary,
                        marginBottom: 12,
                      }}
                    />
                    <Title level={5} style={{ color: WICE_COLORS.textDark }}>
                      Email Address
                    </Title>
                    <Text style={{ color: WICE_COLORS.textLight }}>
                      {profile?.email}
                    </Text>
                  </Card.Grid>
                </Col>

                <Col xs={24} md={12}>
                  <Card.Grid
                    style={{
                      width: "100%",
                      textAlign: "center",
                      boxShadow: "none",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                    }}
                  >
                    <TeamOutlined
                      style={{
                        fontSize: 32,
                        color: WICE_COLORS.secondary,
                        marginBottom: 12,
                      }}
                    />
                    <Title level={5} style={{ color: WICE_COLORS.textDark }}>
                      Department
                    </Title>
                    <Text style={{ color: WICE_COLORS.textLight }}>
                      {profile?.department}
                    </Text>
                  </Card.Grid>
                </Col>

                <Col xs={24} md={12}>
                  <Card.Grid
                    style={{
                      width: "100%",
                      textAlign: "center",
                      boxShadow: "none",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                    }}
                  >
                    <TeamOutlined
                      style={{
                        fontSize: 32,
                        color: WICE_COLORS.secondary,
                        marginBottom: 12,
                      }}
                    />
                    <Title level={5} style={{ color: WICE_COLORS.textDark }}>
                      Team
                    </Title>
                    <Text style={{ color: WICE_COLORS.textLight }}>
                      {profile?.team}
                    </Text>
                  </Card.Grid>
                </Col>

                {/* <Col xs={24} md={12}>
                  <Card.Grid
                    style={{
                      width: "100%",
                      textAlign: "center",
                      boxShadow: "none",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                    }}
                  >
                    <UserOutlined
                      style={{
                        fontSize: 32,
                        color: WICE_COLORS.secondary,
                        marginBottom: 12,
                      }}
                    />
                    <Title level={5} style={{ color: WICE_COLORS.textDark }}>
                      Employee ID
                    </Title>
                    <Text style={{ color: WICE_COLORS.textLight }}>
                      {profile?.employeeId || "N/A"}
                    </Text>
                  </Card.Grid>
                </Col> */}
              </Row>

              <Divider>
                <TeamOutlined style={{ color: WICE_COLORS.accent }} />
                <span style={{ marginLeft: 8, color: WICE_COLORS.primary }}>
                  Security Settings
                </span>
              </Divider>

              <Form
                form={form}
                layout="vertical"
                onFinish={handlePasswordUpdate}
                style={{ maxWidth: 500, margin: "0 auto" }}
              >
                <Form.Item
                  name="newPassword"
                  label="New Password"
                  rules={[
                    { required: true, message: "Please enter new password" },
                    {
                      min: 6,
                      message: "Password must be at least 6 characters",
                    },
                  ]}
                >
                  <Input.Password
                    prefix={<LockOutlined />}
                    placeholder="Enter new password"
                    size="large"
                  />
                </Form.Item>

                <Form.Item
                  name="confirmPassword"
                  label="Confirm Password"
                  dependencies={["newPassword"]}
                  rules={[
                    { required: true, message: "Please confirm password" },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        if (!value || getFieldValue("newPassword") === value) {
                          return Promise.resolve();
                        }
                        return Promise.reject(
                          new Error("Passwords do not match"),
                        );
                      },
                    }),
                  ]}
                >
                  <Input.Password
                    prefix={<LockOutlined />}
                    placeholder="Confirm new password"
                    size="large"
                  />
                </Form.Item>

                <Form.Item>
                  <Button
                    type="primary"
                    htmlType="submit"
                    size="large"
                    loading={passwordLoading}
                    style={{
                      backgroundColor: WICE_COLORS.primary,
                      borderColor: WICE_COLORS.primary,
                      fontFamily: WICE_FONT,
                      fontWeight: 500,
                      width: "100%",
                    }}
                  >
                    Update Password
                  </Button>
                </Form.Item>
              </Form>

              <div
                style={{
                  textAlign: "center",
                  marginTop: 40,
                  paddingTop: 20,
                  borderTop: "1px solid #e2e8f0",
                }}
              >
                <Button
                  type="default"
                  icon={<LogoutOutlined />}
                  size="large"
                  onClick={handleLogout}
                  style={{
                    color: WICE_COLORS.accent,
                    borderColor: WICE_COLORS.accent,
                    fontFamily: WICE_FONT,
                    fontWeight: 500,
                    minWidth: 200,
                  }}
                >
                  Logout
                </Button>
              </div>
            </Card>
          </Col>
        </Row>
      </Content>
    </Layout>
  );
}
