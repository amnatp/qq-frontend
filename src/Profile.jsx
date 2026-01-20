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

function getAvatarUrl(name) {
  if (!name) return "https://ui-avatars.com/api/?background=0ea5e9&color=fff&name=User&bold=true";
  return `https://ui-avatars.com/api/?background=0ea5e9&color=fff&name=${encodeURIComponent(name)}&bold=true`;
}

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

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <Layout className="min-h-screen bg-gray-50 font-sans">
      <Content className="p-6 md:p-10">
        <Row justify="center">
          <Col xs={24} lg={20} xl={18} xxl={16}>
            <Card
              className="w-full max-w-full mx-auto rounded-2xl shadow-lg border border-gray-200 font-sans"
              bodyStyle={{ padding: "32px" }}
            >
              {/* Profile Header */}
              <div className="text-center mb-10">
                <Avatar
                  size={120}
                  src={getAvatarUrl(profile?.name)}
                  className="border-4 border-blue-400 mb-5"
                />
                <Title level={2} className="text-blue-900 font-semibold mb-2">
                  {profile?.name || "User Profile"}
                </Title>
                <Text className="text-gray-500 text-base">
                  {profile?.email || "Employee Profile"}
                </Text>
              </div>

              {/* Professional Information Section */}
              <Divider className="mb-8">
                <TeamOutlined className="text-blue-500 text-lg mr-2" />
                <span className="text-blue-900 font-medium text-lg">
                  Professional Information
                </span>
              </Divider>

              <Row gutter={[32, 24]} className="mb-10">
                <Col xs={24} md={12}>
                  <div className="bg-white border border-gray-200 rounded-lg p-6 text-center hover:shadow-md transition-shadow duration-300">
                    <MailOutlined className="text-3xl text-blue-500 mb-3" />
                    <Title level={5} className="text-gray-800 mb-2">
                      Email Address
                    </Title>
                    <Text className="text-gray-600">{profile?.email}</Text>
                  </div>
                </Col>

                <Col xs={24} md={12}>
                  <div className="bg-white border border-gray-200 rounded-lg p-6 text-center hover:shadow-md transition-shadow duration-300">
                    <TeamOutlined className="text-3xl text-blue-500 mb-3" />
                    <Title level={5} className="text-gray-800 mb-2">
                      Department
                    </Title>
                    <Text className="text-gray-600">{profile?.department}</Text>
                  </div>
                </Col>

                <Col xs={24} md={12}>
                  <div className="bg-white border border-gray-200 rounded-lg p-6 text-center hover:shadow-md transition-shadow duration-300">
                    <TeamOutlined className="text-3xl text-blue-500 mb-3" />
                    <Title level={5} className="text-gray-800 mb-2">
                      Team
                    </Title>
                    <Text className="text-gray-600">{profile?.team}</Text>
                  </div>
                </Col>

                <Col xs={24} md={12}>
                  <div className="bg-white border border-gray-200 rounded-lg p-6 text-center hover:shadow-md transition-shadow duration-300">
                    <UserOutlined className="text-3xl text-blue-500 mb-3" />
                    <Title level={5} className="text-gray-800 mb-2">
                      Employee ID
                    </Title>
                    <Text className="text-gray-600">
                      {profile?.employeeId || "N/A"}
                    </Text>
                  </div>
                </Col>
              </Row>

              {/* Security Settings Section */}
              <Divider className="mb-8">
                <LockOutlined className="text-orange-500 text-lg mr-2" />
                <span className="text-blue-900 font-medium text-lg">
                  Security Settings
                </span>
              </Divider>

              <Form
                form={form}
                layout="vertical"
                onFinish={handlePasswordUpdate}
                className="max-w-lg mx-auto"
              >
                <Form.Item
                  name="newPassword"
                  label={
                    <span className="font-medium text-gray-700">
                      New Password
                    </span>
                  }
                  rules={[
                    { required: true, message: "Please enter new password" },
                    {
                      min: 6,
                      message: "Password must be at least 6 characters",
                    },
                  ]}
                >
                  <Input.Password
                    prefix={<LockOutlined className="text-gray-400" />}
                    placeholder="Enter new password"
                    size="large"
                    className="rounded-lg"
                  />
                </Form.Item>

                <Form.Item
                  name="confirmPassword"
                  label={
                    <span className="font-medium text-gray-700">
                      Confirm Password
                    </span>
                  }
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
                    prefix={<LockOutlined className="text-gray-400" />}
                    placeholder="Confirm new password"
                    size="large"
                    className="rounded-lg"
                  />
                </Form.Item>

                <Form.Item>
                  <Button
                    type="primary"
                    htmlType="submit"
                    size="large"
                    loading={passwordLoading}
                    className="w-full bg-blue-900 hover:bg-blue-800 border-blue-900 hover:border-blue-800 font-medium rounded-lg h-12"
                  >
                    Update Password
                  </Button>
                </Form.Item>
              </Form>

              {/* Logout Button */}
              <div className="text-center mt-10 pt-6 border-t border-gray-200">
                <Button
                  type="default"
                  icon={<LogoutOutlined />}
                  size="large"
                  onClick={handleLogout}
                  className="text-orange-500 border-orange-500 hover:text-orange-600 hover:border-orange-600 font-medium rounded-lg min-w-[200px] h-12 hover:bg-orange-50"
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