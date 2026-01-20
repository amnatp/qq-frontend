import React, { useState, useEffect } from "react";
import {
  Avatar,
  Form,
  Input,
  Button,
  message,
  Spin,
  Card,
  Tabs,
  Tag,
  Space,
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
} from "@ant-design/icons";

import { getProfile, updatePassword } from "./api";
import { getToken, clearToken } from "./auth";

const { TabPane } = Tabs;

function getAvatarUrl(name) {
  if (!name)
    return "https://ui-avatars.com/api/?background=667eea&color=fff&name=User&bold=true";
  return `https://ui-avatars.com/api/?background=667eea&color=fff&name=${encodeURIComponent(name)}&bold=true`;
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
      <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
        <Spin size="large" />
      </div>
    );
  }

  // Profile Information Cards
  const InfoCard = ({ icon, title, value, color = "blue" }) => (
    <div
      className={`bg-white rounded-xl p-5 shadow-lg border-l-4 border-${color}-500 hover:shadow-xl transition-all duration-300 hover:-translate-y-1`}
    >
      <div className="flex items-center mb-3">
        <div className={`p-2 rounded-lg bg-${color}-100 mr-3`}>
          {React.cloneElement(icon, { className: `text-${color}-600 text-lg` })}
        </div>
        <span className="text-sm font-semibold text-gray-600 uppercase tracking-wide">
          {title}
        </span>
      </div>
      <p className="text-gray-800 text-lg font-semibold pl-11 truncate">
        {value || "Not specified"}
      </p>
    </div>
  );

  // Profile Header Component
  const ProfileHeader = () => (
    <div className="text-center mb-10">
      <div className="relative inline-block mb-4">
        <div className="absolute -inset-4 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full blur opacity-25"></div>
        <Avatar
          size={120}
          src={getAvatarUrl(profile?.name)}
          className="border-4 border-white shadow-2xl relative"
          icon={<UserOutlined />}
        />
      </div>
      <h1 className="text-3xl font-bold text-gray-800 mb-2">
        {profile?.name || "User"}
      </h1>
      <Tag color="blue" className="px-4 py-1 rounded-full text-base">
        {profile?.role || "Employee"}
      </Tag>
      <div className="mt-4 text-gray-600">
        <MailOutlined className="mr-2" />
        {profile?.email}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 py-8 px-4 md:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-8">
              <Card className="rounded-2xl shadow-xl border-0 overflow-hidden bg-gradient-to-b from-white to-blue-50">
                <ProfileHeader />

                <div className="border-t pt-6">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-3 rounded-lg hover:bg-blue-50 cursor-pointer transition-colors">
                      <span className="flex items-center">
                        <UserOutlined className="text-blue-500 mr-3" />
                        <span className="font-medium">Profile</span>
                      </span>
                      <CheckCircleOutlined className="text-green-500" />
                    </div>
                    <div
                      className="flex justify-between items-center p-3 rounded-lg hover:bg-blue-50 cursor-pointer transition-colors"
                      onClick={() => setActiveTab("security")}
                    >
                      <span className="flex items-center">
                        <SafetyOutlined className="text-purple-500 mr-3" />
                        <span className="font-medium">Security</span>
                      </span>
                    </div>
                    <div
                      className="flex justify-between items-center p-3 rounded-lg hover:bg-blue-50 cursor-pointer transition-colors"
                      onClick={handleLogout}
                    >
                      <span className="flex items-center">
                        <LogoutOutlined className="text-red-500 mr-3" />
                        <span className="font-medium">Logout</span>
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2">
            <Card className="rounded-2xl shadow-xl border-0 h-full">
              <Tabs
                activeKey={activeTab}
                onChange={setActiveTab}
                className="custom-tabs"
              >
                {/* Profile Tab */}
                <TabPane
                  tab={
                    <span className="flex items-center">
                      <UserOutlined className="mr-2" />
                      Profile Information
                    </span>
                  }
                  key="profile"
                >
                  <div className="space-y-6">
                    <div className="mb-8">
                      <h2 className="text-2xl font-bold text-gray-800 mb-4">
                        Personal Details
                      </h2>
                      <p className="text-gray-600">
                        View and manage your personal information
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <InfoCard
                        icon={<UserOutlined />}
                        title="Full Name"
                        value={profile?.name}
                        color="blue"
                      />
                      <InfoCard
                        icon={<MailOutlined />}
                        title="Email Address"
                        value={profile?.email}
                        color="purple"
                      />
                      {/* <InfoCard
                        icon={<IdcardOutlined />}
                        title="Employee ID"
                        value={profile?.employeeId}
                        color="green"
                      /> */}
                      <InfoCard
                        icon={<TeamOutlined />}
                        title="Department"
                        value={profile?.role}
                        color="orange"
                      />
                      <InfoCard
                        icon={<TeamOutlined />}
                        title="Team"
                        value={profile?.team}
                        color="red"
                      />
                      {/* <InfoCard
                        icon={<TeamOutlined />}
                        title="Role"
                        value={profile?.role}
                        color="indigo"
                      /> */}
                    </div>

                    <div className="bg-blue-50 rounded-xl p-6 mt-8">
                      <div className="flex items-center mb-4">
                        <div className="p-2 rounded-lg bg-blue-100 mr-3">
                          <EditOutlined className="text-blue-600 text-lg" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-800">
                          Profile Status
                        </h3>
                      </div>
                      <p className="text-gray-600 mb-4">
                        Your profile information is up to date. Contact HR if
                        you need to update any details.
                      </p>
                      <div className="flex items-center text-green-600">
                        <CheckCircleOutlined className="mr-2" />
                        <span>Profile verified and active</span>
                      </div>
                    </div>
                  </div>
                </TabPane>

                {/* Security Tab */}
                <TabPane
                  tab={
                    <span className="flex items-center">
                      <SafetyOutlined className="mr-2" />
                      Security Settings
                    </span>
                  }
                  key="security"
                >
                  <div className="space-y-6">
                    <div className="mb-8">
                      <h2 className="text-2xl font-bold text-gray-800 mb-4">
                        Password Management
                      </h2>
                      <p className="text-gray-600">
                        Update your password to keep your account secure
                      </p>
                    </div>

                    <Form
                      form={form}
                      layout="vertical"
                      onFinish={handlePasswordUpdate}
                      className="max-w-lg"
                    >
                      <div className="bg-gray-50 rounded-xl p-6 mb-8">
                        <div className="flex items-center mb-4">
                          <div className="p-2 rounded-lg bg-purple-100 mr-3">
                            <LockOutlined className="text-purple-600 text-lg" />
                          </div>
                          <h3 className="text-lg font-semibold text-gray-800">
                            Password Requirements
                          </h3>
                        </div>
                        <ul className="text-gray-600 space-y-2">
                          <li>• Minimum 6 characters</li>
                          <li>• Use a combination of letters and numbers</li>
                          <li>• Avoid using common passwords</li>
                        </ul>
                      </div>

                      <Form.Item
                        name="newPassword"
                        label={
                          <span className="font-semibold text-gray-700">
                            New Password
                          </span>
                        }
                        rules={[
                          {
                            required: true,
                            message: "Please enter new password",
                          },
                          {
                            min: 6,
                            message: "Password must be at least 6 characters",
                          },
                        ]}
                      >
                        <Input.Password
                          prefix={<LockOutlined className="text-gray-400" />}
                          placeholder="Enter your new password"
                          size="large"
                          className="rounded-xl h-12"
                        />
                      </Form.Item>

                      <Form.Item
                        name="confirmPassword"
                        label={
                          <span className="font-semibold text-gray-700">
                            Confirm Password
                          </span>
                        }
                        dependencies={["newPassword"]}
                        rules={[
                          {
                            required: true,
                            message: "Please confirm your password",
                          },
                          ({ getFieldValue }) => ({
                            validator(_, value) {
                              if (
                                !value ||
                                getFieldValue("newPassword") === value
                              ) {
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
                          prefix={<LockOutlined className="text-gray-400" />}
                          placeholder="Confirm your new password"
                          size="large"
                          className="rounded-xl h-12"
                        />
                      </Form.Item>

                      <Form.Item>
                        <Button
                          type="primary"
                          htmlType="submit"
                          size="large"
                          loading={passwordLoading}
                          className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 border-0 font-semibold rounded-xl h-12 shadow-lg hover:shadow-xl transition-all"
                        >
                          Update Password
                        </Button>
                      </Form.Item>
                    </Form>

                    <div className="mt-10 pt-8 border-t border-gray-200">
                      <Button
                        type="default"
                        icon={<LogoutOutlined />}
                        size="large"
                        onClick={handleLogout}
                        className="w-full text-red-500 border-red-200 hover:text-red-600 hover:border-red-300 hover:bg-red-50 font-semibold rounded-xl h-12 transition-colors"
                        block
                      >
                        Logout from all devices
                      </Button>
                    </div>
                  </div>
                </TabPane>
              </Tabs>
            </Card>
          </div>
        </div>
      </div>

      <style jsx>{`
        .custom-tabs :global(.ant-tabs-nav) {
          margin-bottom: 2rem;
        }
        .custom-tabs :global(.ant-tabs-tab) {
          padding: 12px 24px;
          font-weight: 500;
        }
        .custom-tabs :global(.ant-tabs-tab-active) {
          color: #667eea;
        }
        .custom-tabs :global(.ant-tabs-ink-bar) {
          background: linear-gradient(to right, #667eea, #764ba2);
        }
      `}</style>
    </div>
  );
}
