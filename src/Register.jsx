import React, { useState, useEffect } from "react";
import { register } from "./api";
import { Form, Input, Button, Select, Card } from "antd";
import { LockOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

export default function Register({ onRegistered }) {
  const [form] = Form.useForm();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const navigate = useNavigate();

  // Static options for dropdowns
  const userRoleOptions = [
    "Sales",
    "MarketingManager",
    "SalesManager",
    "Marketing",
    "SeniorManager",
    "GeneralManager",
    "SuperAdmin",
  ];
  const userLevelOptions = [
    "Sales",
    "SalesManager",
    "Marketing",
    "MarketingManager",
    "SeniorManager",
    "GeneralManager",
    "SuperAdmin",
  ];
  const userTeamOptions = [
    "BD",
    "BE-IN",
    "SALES FORCE 1",
    "VICTORY",
    "USA",
    "Overseas",
    "Transport",
    "Procurement",
    "Sales-Co",
    "DataAnalysis",
    "MARKETING",
    "OTHER",
    "SUPER ADMIN",
  ];
  const departmentOptions = ["Procurement", "Sales-Co"];

  async function handleFinish(values) {
    setLoading(true);
    const res = await register(values);
    setLoading(false);
    if (res.error) {
      setError(res.error);
    } else {
      if (typeof onRegistered === "function") {
        onRegistered();
      }
      setError("");
      navigate("/");
    }
  }

  // Color palette (copied from Login)
  const colors = {
    darkBg: "linear-gradient(135deg, #0F172A 0%, #1E293B 100%)",
    lightBg: "linear-gradient(135deg, #F1F5F9 0%, #CBD5E1 100%)",
    containerDark: "rgba(30,41,59,0.95)",
    containerLight: "rgba(241,245,249,0.95)",
    heading: darkMode ? "#F1F5F9" : "#1E293B",
    body: darkMode ? "#CBD5E1" : "#334155",
    placeholder: "#94A3B8",
    error: "#F87171",
    success: "#4ADE80",
    buttonGradient: "linear-gradient(135deg, #3B82F6 0%, #6366F1 100%)",
    shadow: "0 4px 24px 0 rgba(0,0,0,0.20)",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: darkMode ? colors.darkBg : colors.lightBg,
        transition: "background 0.3s",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 420,
          borderRadius: 20,
          boxShadow: colors.shadow,
          background: darkMode ? colors.containerDark : colors.containerLight,
          padding: "40px 32px",
          position: "relative",
        }}
      >
        {/* Dark/Light mode toggle */}
        <button
          type="button"
          aria-label="Toggle dark mode"
          onClick={() => setDarkMode(!darkMode)}
          style={{
            position: "absolute",
            top: 18,
            right: 18,
            background: "none",
            border: "none",
            cursor: "pointer",
            color: colors.heading,
            fontSize: 22,
            transition: "color 0.3s",
          }}
        >
          {darkMode ? "🌙" : "☀️"}
        </button>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            marginBottom: 32,
          }}
        >
          <LockOutlined
            style={{
              fontSize: 48,
              color: colors.heading,
              background: darkMode ? "#1E293B" : "#F1F5F9",
              borderRadius: "50%",
              padding: 8,
              boxShadow: colors.shadow,
            }}
          />
          <h2
            style={{
              color: colors.heading,
              fontWeight: 700,
              fontSize: 28,
              margin: "18px 0 6px",
            }}
          >
            WICE Logistics
          </h2>
          <p style={{ color: colors.body, fontSize: 16 }}>
            Create your secure account
          </p>
        </div>
        {error && (
          <div
            style={{
              color: colors.error,
              textAlign: "center",
              marginBottom: 18,
              fontWeight: 500,
            }}
          >
            {error}
          </div>
        )}
        <Form
          form={form}
          layout="vertical"
          style={{ width: "100%" }}
          onFinish={handleFinish}
          autoComplete="off"
        >
          <Form.Item
            label={
              <span style={{ color: colors.body, fontWeight: 600 }}>Name</span>
            }
            name="name"
            rules={[{ required: true, message: "Please enter your name" }]}
          >
            <Input
              placeholder="Full Name"
              size="large"
              style={{
                borderRadius: 12,
                background: darkMode ? "#1E293B" : "#F1F5F9",
                color: colors.heading,
                border: "1px solid #334155",
                boxShadow: colors.shadow,
                fontSize: 16,
                padding: "10px 14px",
              }}
            />
          </Form.Item>
          <Form.Item
            label={
              <span style={{ color: colors.body, fontWeight: 600 }}>Email</span>
            }
            name="email"
            rules={[
              {
                required: true,
                type: "email",
                message: "Please enter your email",
              },
            ]}
          >
            <Input
              placeholder="Email Address"
              size="large"
              style={{
                borderRadius: 12,
                background: darkMode ? "#1E293B" : "#F1F5F9",
                color: colors.heading,
                border: "1px solid #334155",
                boxShadow: colors.shadow,
                fontSize: 16,
                padding: "10px 14px",
              }}
            />
          </Form.Item>
          <Form.Item
            label={
              <span style={{ color: colors.body, fontWeight: 600 }}>
                User Role
              </span>
            }
            name="userRole"
            rules={[{ required: true, message: "Please select a user role" }]}
          >
            <Select
              placeholder="Select User Role"
              size="large"
              style={{ borderRadius: 12 }}
            >
              {userRoleOptions.map((r) => (
                <Select.Option key={r} value={r}>
                  {r}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            label={
              <span style={{ color: colors.body, fontWeight: 600 }}>
                User Level
              </span>
            }
            name="userLevel"
            rules={[{ required: true, message: "Please select a user level" }]}
          >
            <Select
              placeholder="Select User Level"
              size="large"
              style={{ borderRadius: 12 }}
            >
              {userLevelOptions.map((l) => (
                <Select.Option key={l} value={l}>
                  {l}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            label={
              <span style={{ color: colors.body, fontWeight: 600 }}>
                User Team
              </span>
            }
            name="userTeam"
            rules={[{ required: true, message: "Please select a user team" }]}
          >
            <Select
              placeholder="Select User Team"
              size="large"
              style={{ borderRadius: 12 }}
            >
              {userTeamOptions.map((t) => (
                <Select.Option key={t} value={t}>
                  {t}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            label={
              <span style={{ color: colors.body, fontWeight: 600 }}>
                Department
              </span>
            }
            name="department"
          >
            <Select
              allowClear
              placeholder="Select Department (optional)"
              size="large"
              style={{ borderRadius: 12 }}
            >
              {departmentOptions.map((department) => (
                <Select.Option key={department} value={department}>
                  {department}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            label={
              <span style={{ color: colors.body, fontWeight: 600 }}>
                Password
              </span>
            }
            name="password"
            rules={[
              {
                required: true,
                min: 6,
                message: "Password must be at least 6 characters",
              },
            ]}
          >
            <Input.Password
              placeholder="Password"
              size="large"
              style={{
                borderRadius: 12,
                background: darkMode ? "#1E293B" : "#F1F5F9",
                color: colors.heading,
                border: "1px solid #334155",
                boxShadow: colors.shadow,
                fontSize: 16,
                padding: "10px 14px",
              }}
            />
          </Form.Item>
          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              block
              size="large"
              loading={loading}
              style={{
                background: colors.buttonGradient,
                color: "#F1F5F9",
                fontWeight: 700,
                borderRadius: 12,
                boxShadow: colors.shadow,
                border: "none",
                fontSize: 18,
                height: 48,
                marginTop: 8,
                letterSpacing: "0.5px",
              }}
            >
              Register
            </Button>
          </Form.Item>
        </Form>
      </div>
    </div>
  );
}
