import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "./api";
import { consumeLogoutReason, setToken } from "./auth";
import { Form, Input, Button } from "antd";
import { LockOutlined } from "@ant-design/icons";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Login = ({ onLoginSuccess }) => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const logoutReason = consumeLogoutReason();
    if (logoutReason === "expired") {
      toast.info("Your session expired. Please log in again.", {
        position: "top-right",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        theme: "light",
      });
    }
  }, []);

  async function handleFinish(values) {
    setLoading(true);
    setError(""); // Clear previous errors

    try {
      const res = await login(values);
      if (res.token) {
        setToken(res.token);
        if (typeof onLoginSuccess === "function") {
          onLoginSuccess();
        }

        // Show success toast
        toast.success("Login successful! Redirecting...", {
          position: "top-right",
          autoClose: 2000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          theme: darkMode ? "dark" : "light",
        });

        // Navigate after a short delay to show the success message
        setTimeout(() => {
          navigate("/");
        }, 1000);
      }
    } catch (err) {
      const errorMessage = err.message || "Login failed. Please check your credentials.";
      setError(errorMessage);

      // Show error toast with more details
      let toastMessage = errorMessage;
      let toastType = "error";

      // Customize messages based on error type
      if (err.status === 401) {
        toastMessage = "Invalid email or password";
      } else if (err.status === 403) {
        toastMessage = "Account is inactive. Please contact support.";
        toastType = "warning";
      } else if (err.status === 429) {
        toastMessage = "Too many login attempts. Please try again later.";
      } else if (err.status === 500) {
        toastMessage = "Server error. Please try again later.";
      }

      // Show appropriate toast
      if (toastType === "error") {
        toast.error(toastMessage, {
          position: "top-right",
          autoClose: 5000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          theme: darkMode ? "dark" : "light",
        });
      } else if (toastType === "warning") {
        toast.warning(toastMessage, {
          position: "top-right",
          autoClose: 5000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          theme: darkMode ? "dark" : "light",
        });
      }

      // Clear form password field for security
      form.setFieldsValue({ password: "" });

    } finally {
      setLoading(false);
    }
  }

  // Color palette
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
    <>
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme={darkMode ? "dark" : "light"}
      />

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
              Sign in to your account
            </p>
          </div>

          {error && (
            <div
              style={{
                color: colors.error,
                textAlign: "center",
                marginBottom: 18,
                fontWeight: 500,
                fontSize: 14,
                padding: "10px",
                backgroundColor: darkMode ? "#7F1D1D20" : "#FEF2F2",
                borderRadius: 8,
                border: `1px solid ${colors.error}30`,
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
                <span style={{ color: colors.body, fontWeight: 600 }}>Email</span>
              }
              name="email"
              rules={[
                {
                  required: true,
                  type: "email",
                  message: "Please enter a valid email",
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
                  Password
                </span>
              }
              name="password"
              rules={[{ required: true, message: "Please enter your password" }]}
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
                Login
              </Button>
            </Form.Item>
          </Form>
        </div>
      </div>
    </>
  );
};

export default Login;
