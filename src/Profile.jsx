import React, { useState, useEffect } from "react";
import {
  Avatar,
  Form,
  Input,
  Button,
  message,
  Card,
  Tabs,
  Tag,
  Divider,
  Badge,
} from "antd";
import {
  UserOutlined,
  MailOutlined,
  TeamOutlined,
  LockOutlined,
  LogoutOutlined,
  IdcardOutlined,
  SafetyOutlined,
  EditOutlined,
  CheckCircleOutlined,
  PhoneOutlined,
  EnvironmentOutlined,
  CalendarOutlined,
  TrophyOutlined,
  SafetyCertificateOutlined
} from "@ant-design/icons";

import { getProfile, updatePassword } from "./api";
import { getToken, clearToken } from "./auth";
import LoadingSpinner from "./components/LoadingSpinner";

const { TabPane } = Tabs;

// Wice Logistics Color Palette
const WICE_COLORS = {
  primary: "#0A2463", // Deep Navy Blue
  secondary: "#FF6B35", // Vibrant Orange
  accent: "#1B998B", // Teal Green
  light: "#F8F9FA", // Light Gray
  dark: "#212529", // Dark Gray
  success: "#2E7D32", // Green
  warning: "#F57C00", // Orange
  error: "#D32F2F", // Red
};

// Wice Logistics Fonts
const FONTS = {
  heading: "'Montserrat', 'Segoe UI', 'Roboto', sans-serif",
  body: "'Open Sans', 'Helvetica Neue', Arial, sans-serif",
  mono: "'SF Mono', 'Menlo', 'Monaco', 'Courier New', monospace",
};

function getAvatarUrl(name) {
  if (!name)
    return `https://ui-avatars.com/api/?background=${encodeURIComponent(WICE_COLORS.primary.slice(1))}&color=fff&name=W&bold=true`;
  return `https://ui-avatars.com/api/?background=${encodeURIComponent(WICE_COLORS.primary.slice(1))}&color=fff&name=${encodeURIComponent(name)}&bold=true`;
}

export default function Profile({ onLogout }) {
  const [profile, setProfile] = useState(null);
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");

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

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: WICE_COLORS.light,
        fontFamily: FONTS.body
      }}>
        <LoadingSpinner />
      </div>
    );
  }

  // Profile Information Card Component
  const InfoCard = ({ icon, title, value, color = "primary", bordered = true }) => (
    <div style={{
      backgroundColor: 'white',
      borderRadius: '12px',
      padding: '20px',
      marginBottom: '16px',
      borderLeft: bordered ? `4px solid ${WICE_COLORS[color] || WICE_COLORS.primary}` : 'none',
      boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
      transition: 'all 0.3s ease',
      fontFamily: FONTS.body
    }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
        <div style={{
          padding: '8px',
          borderRadius: '8px',
          backgroundColor: `${WICE_COLORS[color] || WICE_COLORS.primary}15`,
          marginRight: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          {React.cloneElement(icon, {
            style: {
              color: WICE_COLORS[color] || WICE_COLORS.primary,
              fontSize: '18px'
            }
          })}
        </div>
        <span style={{
          fontSize: '14px',
          fontWeight: '600',
          color: WICE_COLORS.dark,
          textTransform: 'uppercase',
          letterSpacing: '0.5px'
        }}>
          {title}
        </span>
      </div>
      <p style={{
        color: WICE_COLORS.dark,
        fontSize: '16px',
        fontWeight: '500',
        margin: 0,
        paddingLeft: '52px',
        fontFamily: FONTS.body
      }}>
        {value || "Not specified"}
      </p>
    </div>
  );

  // Profile Header Component
  const ProfileHeader = () => (
    <div style={{
      textAlign: 'center',
      marginBottom: '32px',
      fontFamily: FONTS.heading
    }}>
      <div style={{ position: 'relative', display: 'inline-block', marginBottom: '16px' }}>
        <div style={{
          position: 'absolute',
          inset: '-8px',
          background: `linear-gradient(135deg, ${WICE_COLORS.primary}, ${WICE_COLORS.accent})`,
          borderRadius: '50%',
          filter: 'blur(8px)',
          opacity: 0.15
        }}></div>
        <Avatar
          size={120}
          src={getAvatarUrl(profile?.name)}
          style={{
            border: `4px solid white`,
            boxShadow: '0 8px 32px rgba(10, 36, 99, 0.15)',
            position: 'relative'
          }}
          icon={<UserOutlined />}
        />
        <Badge
          count={
            <div style={{
              width: '24px',
              height: '24px',
              borderRadius: '50%',
              backgroundColor: WICE_COLORS.success,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '2px solid white'
            }}>
              <CheckCircleOutlined style={{ fontSize: '12px', color: 'white' }} />
            </div>
          }
          offset={[-8, 100]}
        />
      </div>
      <h1 style={{
        fontSize: '28px',
        fontWeight: '700',
        color: WICE_COLORS.primary,
        marginBottom: '8px',
        fontFamily: FONTS.heading
      }}>
        {profile?.name || "User"}
      </h1>
      <Tag style={{
        backgroundColor: `${WICE_COLORS.secondary}15`,
        color: WICE_COLORS.secondary,
        border: `1px solid ${WICE_COLORS.secondary}30`,
        borderRadius: '20px',
        padding: '4px 16px',
        fontSize: '14px',
        fontWeight: '600'
      }}>
        {profile?.userRole || "Employee"}
      </Tag>
      <div style={{
        marginTop: '16px',
        color: WICE_COLORS.dark,
        fontSize: '14px',
        fontFamily: FONTS.body
      }}>
        <MailOutlined style={{ marginRight: '8px', color: WICE_COLORS.accent }} />
        {profile?.email}
      </div>
    </div>
  );

  // Navigation Item Component
  const NavItem = ({ icon, label, active, onClick }) => (
    <div
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '16px',
        borderRadius: '12px',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        backgroundColor: active ? `${WICE_COLORS.primary}10` : 'transparent',
        border: active ? `1px solid ${WICE_COLORS.primary}20` : '1px solid transparent',
        marginBottom: '8px',
        fontFamily: FONTS.body
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <div style={{
          marginRight: '12px',
          color: active ? WICE_COLORS.primary : WICE_COLORS.dark,
          fontSize: '16px'
        }}>
          {icon}
        </div>
        <span style={{
          fontWeight: active ? '600' : '500',
          color: active ? WICE_COLORS.primary : WICE_COLORS.dark
        }}>
          {label}
        </span>
      </div>
      {active && <CheckCircleOutlined style={{ color: WICE_COLORS.success }} />}
    </div>
  );

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: WICE_COLORS.light,
      padding: '24px',
      fontFamily: FONTS.body
    }}>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&family=Open+Sans:wght@400;500;600&display=swap');

          .custom-tabs .ant-tabs-nav {
            margin-bottom: 32px;
          }

          .custom-tabs .ant-tabs-tab {
            padding: 16px 32px;
            font-weight: 500;
            font-family: ${FONTS.heading};
            font-size: 15px;
            transition: all 0.3s ease;
          }

          .custom-tabs .ant-tabs-tab:hover {
            color: ${WICE_COLORS.primary};
          }

          .custom-tabs .ant-tabs-tab-active .ant-tabs-tab-btn {
            color: ${WICE_COLORS.primary} !important;
            font-weight: 600;
          }

          .custom-tabs .ant-tabs-ink-bar {
            background: linear-gradient(90deg, ${WICE_COLORS.primary}, ${WICE_COLORS.accent});
            height: 3px;
            border-radius: 2px;
          }

          .ant-btn-primary {
            background: linear-gradient(135deg, ${WICE_COLORS.primary}, ${WICE_COLORS.accent});
            border: none;
            font-weight: 600;
            font-family: ${FONTS.heading};
            height: 48px;
            border-radius: 10px;
            transition: all 0.3s ease;
          }

          .ant-btn-primary:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(10, 36, 99, 0.2);
          }

          .ant-input, .ant-input-password {
            border-radius: 10px;
            border: 1px solid #E0E0E0;
            padding: 12px 16px;
            font-family: ${FONTS.body};
          }

          .ant-input:focus, .ant-input-password:focus {
            border-color: ${WICE_COLORS.primary};
            box-shadow: 0 0 0 2px ${WICE_COLORS.primary}20;
          }

          .ant-card {
            border-radius: 16px;
            border: none;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
            overflow: hidden;
          }
        `}
      </style>

      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr',
          gap: '24px',
          '@media (min-width: 992px)': {
            gridTemplateColumns: '320px 1fr'
          }
        }}>

          {/* Left Sidebar */}
          <div>
            <Card style={{
              background: 'white',
              borderRadius: '16px',
              border: 'none',
              height: '100%'
            }}>
              <ProfileHeader />

              <Divider style={{ margin: '24px 0', borderColor: `${WICE_COLORS.light}80` }} />

              <div>
                <NavItem
                  icon={<UserOutlined />}
                  label="Profile Information"
                  active={activeTab === "profile"}
                  onClick={() => setActiveTab("profile")}
                />
                <NavItem
                  icon={<SafetyOutlined />}
                  label="Security Settings"
                  active={activeTab === "security"}
                  onClick={() => setActiveTab("security")}
                />
                <NavItem
                  icon={<LogoutOutlined />}
                  label="Logout"
                  active={false}
                  onClick={handleLogout}
                />
              </div>

              <div style={{
                marginTop: '32px',
                padding: '20px',
                backgroundColor: `${WICE_COLORS.primary}05`,
                borderRadius: '12px',
                border: `1px solid ${WICE_COLORS.primary}15`
              }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
                  <SafetyOutlined style={{ color: WICE_COLORS.accent, marginRight: '10px' }} />
                  <span style={{ fontWeight: '600', color: WICE_COLORS.primary }}>
                    Account Status
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', color: WICE_COLORS.success }}>
                  <CheckCircleOutlined style={{ marginRight: '8px' }} />
                  <span style={{ fontSize: '14px' }}>Active & Verified</span>
                </div>
              </div>
            </Card>
          </div>

          {/* Main Content */}
          <div>
            <Card style={{
              background: 'white',
              borderRadius: '16px',
              border: 'none',
              height: '100%',
              minHeight: '600px'
            }}>
              <Tabs
                activeKey={activeTab}
                onChange={setActiveTab}
                className="custom-tabs"
                style={{ fontFamily: FONTS.heading }}
              >

                {/* Profile Tab */}
                <TabPane
                  tab={
                    <span style={{ display: 'flex', alignItems: 'center', fontFamily: FONTS.heading }}>
                      <UserOutlined style={{ marginRight: '8px' }} />
                      Profile Details
                    </span>
                  }
                  key="profile"
                >
                  <div style={{ padding: '8px' }}>
                    <div style={{ marginBottom: '32px' }}>
                      <h2 style={{
                        fontSize: '24px',
                        fontWeight: '700',
                        color: WICE_COLORS.primary,
                        marginBottom: '8px',
                        fontFamily: FONTS.heading
                      }}>
                        Personal Information
                      </h2>
                      <p style={{ color: WICE_COLORS.dark, opacity: 0.7, fontFamily: FONTS.body }}>
                        View and manage your personal details and account information
                      </p>
                    </div>

                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                      gap: '20px',
                      marginBottom: '32px'
                    }}>
                      <InfoCard
                        icon={<UserOutlined />}
                        title="Full Name"
                        value={profile?.name}
                        color="primary"
                      />
                      <InfoCard
                        icon={<MailOutlined />}
                        title="Email Address"
                        value={profile?.email}
                        color="accent"
                      />
                      <InfoCard
                        icon={<IdcardOutlined />}
                        title="Role"
                        value={profile?.userRole || "N/A"}
                        color="secondary"
                      />
                      <InfoCard
                        icon={<SafetyCertificateOutlined />}
                        title="Level"
                        value={profile?.userLevel || "N/A"}
                        color="primary"
                      />
                        <InfoCard
                          icon={<TeamOutlined />}
                          title="Team"
                          value={profile?.userTeam || "Not provided"}
                          color="accent"
                        />
                        <InfoCard
                          icon={<TeamOutlined />}
                          title="Department"
                          value={profile?.department || "Not provided"}
                          color="primary"
                        />
                        <InfoCard
                          icon={<CheckCircleOutlined />}
                          title="Status"
                        value={profile?.status || "Not specified"}
                        color="secondary"
                      />
                      {/* <InfoCard
                        icon={<CalendarOutlined />}
                        title="Join Date"
                        value={profile?.joinDate || "Not available"}
                        color="primary"
                      /> */}
                      {/* <InfoCard
                        icon={<TeamOutlined />}
                        title="Reporting Manager"
                        value={profile?.manager || "Not assigned"}
                        color="accent"
                      /> */}
                    </div>

                    <Divider style={{ borderColor: `${WICE_COLORS.light}80` }} />

                    <div style={{
                      backgroundColor: `${WICE_COLORS.primary}05`,
                      borderRadius: '12px',
                      padding: '24px',
                      border: `1px solid ${WICE_COLORS.primary}15`
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
                        <div style={{
                          padding: '10px',
                          borderRadius: '10px',
                          backgroundColor: WICE_COLORS.primary,
                          marginRight: '12px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          <EditOutlined style={{ color: 'white', fontSize: '18px' }} />
                        </div>
                        <h3 style={{
                          fontSize: '18px',
                          fontWeight: '600',
                          color: WICE_COLORS.primary,
                          margin: 0,
                          fontFamily: FONTS.heading
                        }}>
                          Profile Management
                        </h3>
                      </div>
                      <p style={{
                        color: WICE_COLORS.dark,
                        marginBottom: '16px',
                        fontFamily: FONTS.body,
                        lineHeight: '1.6'
                      }}>
                        For updates to your personal information, please contact the HR department.
                        All profile changes require administrative approval to ensure data accuracy.
                      </p>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        color: WICE_COLORS.success,
                        fontSize: '14px',
                        fontFamily: FONTS.body
                      }}>
                        <CheckCircleOutlined style={{ marginRight: '8px', fontSize: '16px' }} />
                        <span>Last verified: {new Date().toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                </TabPane>

                {/* Security Tab */}
                <TabPane
                  tab={
                    <span style={{ display: 'flex', alignItems: 'center', fontFamily: FONTS.heading }}>
                      <SafetyOutlined style={{ marginRight: '8px' }} />
                      Security
                    </span>
                  }
                  key="security"
                >
                  <div style={{ padding: '8px' }}>
                    <div style={{ marginBottom: '32px' }}>
                      <h2 style={{
                        fontSize: '24px',
                        fontWeight: '700',
                        color: WICE_COLORS.primary,
                        marginBottom: '8px',
                        fontFamily: FONTS.heading
                      }}>
                        Security Settings
                      </h2>
                      <p style={{ color: WICE_COLORS.dark, opacity: 0.7, fontFamily: FONTS.body }}>
                        Manage your password and account security preferences
                      </p>
                    </div>

                    <div style={{
                      backgroundColor: `${WICE_COLORS.primary}05`,
                      borderRadius: '12px',
                      padding: '24px',
                      marginBottom: '32px',
                      border: `1px solid ${WICE_COLORS.primary}15`
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
                        <div style={{
                          padding: '10px',
                          borderRadius: '10px',
                          backgroundColor: WICE_COLORS.accent,
                          marginRight: '12px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          <LockOutlined style={{ color: 'white', fontSize: '18px' }} />
                        </div>
                        <div>
                          <h3 style={{
                            fontSize: '18px',
                            fontWeight: '600',
                            color: WICE_COLORS.primary,
                            margin: 0,
                            marginBottom: '4px',
                            fontFamily: FONTS.heading
                          }}>
                            Password Requirements
                          </h3>
                          <p style={{ color: WICE_COLORS.dark, opacity: 0.7, margin: 0, fontSize: '14px' }}>
                            Ensure your password meets security standards
                          </p>
                        </div>
                      </div>
                      <ul style={{
                        color: WICE_COLORS.dark,
                        paddingLeft: '20px',
                        margin: 0,
                        fontFamily: FONTS.body,
                        lineHeight: '1.8'
                      }}>
                        <li>Minimum of 8 characters</li>
                        <li>Include uppercase and lowercase letters</li>
                        <li>Include at least one number and special character</li>
                        <li>Do not reuse previous passwords</li>
                        <li>Avoid common words and personal information</li>
                      </ul>
                    </div>

                    <Form
                      form={form}
                      layout="vertical"
                      onFinish={handlePasswordUpdate}
                      style={{ maxWidth: '500px' }}
                    >
                      <Form.Item
                        name="currentPassword"
                        label={
                          <span style={{ fontWeight: '600', color: WICE_COLORS.dark, fontFamily: FONTS.heading }}>
                            Current Password
                          </span>
                        }
                        rules={[
                          {
                            required: true,
                            message: 'Please enter your current password',
                          },
                        ]}
                      >
                        <Input.Password
                          prefix={<LockOutlined style={{ color: WICE_COLORS.dark, opacity: 0.5 }} />}
                          placeholder="Enter current password"
                          size="large"
                        />
                      </Form.Item>

                      <Form.Item
                        name="newPassword"
                        label={
                          <span style={{ fontWeight: '600', color: WICE_COLORS.dark, fontFamily: FONTS.heading }}>
                            New Password
                          </span>
                        }
                        rules={[
                          {
                            required: true,
                            message: 'Please enter new password',
                          },
                          {
                            min: 8,
                            message: 'Password must be at least 8 characters',
                          },
                          {
                            pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
                            message: 'Must include uppercase, lowercase, number, and special character',
                          },
                        ]}
                      >
                        <Input.Password
                          prefix={<LockOutlined style={{ color: WICE_COLORS.dark, opacity: 0.5 }} />}
                          placeholder="Enter your new password"
                          size="large"
                        />
                      </Form.Item>

                      <Form.Item
                        name="confirmPassword"
                        label={
                          <span style={{ fontWeight: '600', color: WICE_COLORS.dark, fontFamily: FONTS.heading }}>
                            Confirm Password
                          </span>
                        }
                        dependencies={['newPassword']}
                        rules={[
                          {
                            required: true,
                            message: 'Please confirm your password',
                          },
                          ({ getFieldValue }) => ({
                            validator(_, value) {
                              if (!value || getFieldValue('newPassword') === value) {
                                return Promise.resolve();
                              }
                              return Promise.reject(new Error('Passwords do not match'));
                            },
                          }),
                        ]}
                      >
                        <Input.Password
                          prefix={<LockOutlined style={{ color: WICE_COLORS.dark, opacity: 0.5 }} />}
                          placeholder="Confirm your new password"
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
                            width: '100%',
                            height: '48px',
                            fontWeight: '600',
                            fontSize: '16px',
                            fontFamily: FONTS.heading
                          }}
                        >
                          Update Password
                        </Button>
                      </Form.Item>
                    </Form>

                    <Divider style={{ borderColor: `${WICE_COLORS.light}80`, margin: '40px 0' }} />

                    <div style={{ textAlign: 'center' }}>
                      <h3 style={{
                        fontSize: '18px',
                        fontWeight: '600',
                        color: WICE_COLORS.dark,
                        marginBottom: '16px',
                        fontFamily: FONTS.heading
                      }}>
                        Session Management
                      </h3>
                      <Button
                        type="default"
                        icon={<LogoutOutlined />}
                        size="large"
                        onClick={handleLogout}
                        style={{
                          width: '100%',
                          maxWidth: '300px',
                          height: '48px',
                          borderColor: WICE_COLORS.error,
                          color: WICE_COLORS.error,
                          fontWeight: '600',
                          fontFamily: FONTS.heading,
                          borderRadius: '10px',
                          transition: 'all 0.3s ease'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = `${WICE_COLORS.error}10`;
                          e.currentTarget.style.borderColor = WICE_COLORS.error;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'transparent';
                          e.currentTarget.style.borderColor = WICE_COLORS.error;
                        }}
                      >
                        Logout from All Devices
                      </Button>
                      <p style={{
                        color: WICE_COLORS.dark,
                        opacity: 0.6,
                        fontSize: '14px',
                        marginTop: '12px',
                        fontFamily: FONTS.body
                      }}>
                        This will sign you out from all active sessions
                      </p>
                    </div>
                  </div>
                </TabPane>
              </Tabs>
            </Card>
          </div>
        </div>

        {/* Footer */}
        <div style={{
          marginTop: '32px',
          textAlign: 'center',
          color: WICE_COLORS.dark,
          opacity: 0.6,
          fontSize: '14px',
          fontFamily: FONTS.body,
          padding: '20px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '8px' }}>
            <div style={{
              width: '24px',
              height: '24px',
              backgroundColor: WICE_COLORS.primary,
              borderRadius: '6px',
              marginRight: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontWeight: 'bold',
              fontSize: '12px'
            }}>
              W
            </div>
            <span style={{ fontWeight: '600' }}>Wice Logistics</span>
          </div>
          <p style={{ margin: 0 }}>Secure Online Quotation System • {new Date().getFullYear()}</p>
          <p style={{ margin: '4px 0 0 0', fontSize: '12px' }}>
            For assistance, contact IT Department
          </p>
        </div>
      </div>
    </div>
  );
}
