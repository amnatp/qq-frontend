import React, { useState } from "react";
import { Form, Input, Button, Select, Card, Modal } from "antd";
import { CheckCircleOutlined } from "@ant-design/icons";
import { Navigate } from "react-router-dom";
import { register } from "../api";
import { getToken } from "../auth";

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
  "Oveaseas",
  "Transport",
  "Procurement",
  "Sales-Co",
  "DataAnalysis",
  "MARKETING",
  "OTHER",
  "SUPER ADMIN",
];
const departmentOptions = ["Procurement", "Sales-Co"];

export default function CreateUser({ currentUser }) {
  const [form] = Form.useForm();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (currentUser && currentUser.userRole !== "SuperAdmin") {
    return <Navigate to="/" replace />;
  }

  async function handleFinish(values) {
    setLoading(true);
    setError("");
    try {
      const token = getToken();
      const res = await register(values, token);
      if (res.error) {
        setError(res.error);
        return;
      }
      Modal.confirm({
        title: "User Created",
        content: `${values.name} has been created successfully.`,
        okText: "OK",
        cancelText: "Close",
        icon: <CheckCircleOutlined style={{ color: "#52c41a" }} />,
        okButtonProps: {
          style: {
            backgroundColor: "#1a237e",
            borderColor: "#1a237e",
            color: "#fff",
          },
        },
        onOk: () => window.location.reload(),
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ padding: "24px 0" }}>
      <Card
        title="Create New User"
        style={{ maxWidth: 720, margin: "0 auto", borderRadius: 12 }}
      >
        {error && (
          <div style={{ color: "#E53935", marginBottom: 16, fontWeight: 500 }}>
            {error}
          </div>
        )}
        <Form
          form={form}
          layout="vertical"
          onFinish={handleFinish}
          autoComplete="off"
        >
          <Form.Item
            label="Name"
            name="name"
            rules={[{ required: true, message: "Please enter the name" }]}
          >
            <Input placeholder="Full Name" />
          </Form.Item>
          <Form.Item
            label="Email"
            name="email"
            rules={[
              {
                required: true,
                type: "email",
                message: "Please enter a valid email",
              },
            ]}
          >
            <Input placeholder="Email Address" />
          </Form.Item>
          <Form.Item
            label="User Role"
            name="userRole"
            rules={[{ required: true, message: "Please select a user role" }]}
          >
            <Select placeholder="Select User Role">
              {userRoleOptions.map((role) => (
                <Select.Option key={role} value={role}>
                  {role}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            label="User Level"
            name="userLevel"
            rules={[{ required: true, message: "Please select a user level" }]}
          >
            <Select placeholder="Select User Level">
              {userLevelOptions.map((level) => (
                <Select.Option key={level} value={level}>
                  {level}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            label="User Team"
            name="userTeam"
            rules={[{ required: true, message: "Please select a user team" }]}
          >
            <Select placeholder="Select User Team">
              {userTeamOptions.map((team) => (
                <Select.Option key={team} value={team}>
                  {team}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item label="Department" name="department">
            <Select allowClear placeholder="Select Department (optional)">
              {departmentOptions.map((department) => (
                <Select.Option key={department} value={department}>
                  {department}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            label="Password"
            name="password"
            rules={[
              {
                required: true,
                min: 6,
                message: "Password must be at least 6 characters",
              },
            ]}
          >
            <Input.Password placeholder="Password" />
          </Form.Item>
          <Form.Item label="Phone No." name="phoneNo">
            <Input placeholder="Phone Number (optional)" />
          </Form.Item>
          <Form.Item
            label="Office No."
            name="officeNo"
            rules={[{ required: true, message: "Please enter office number" }]}
          >
            <Input placeholder="Office Number" />
          </Form.Item>
          <Form.Item
            label="Extension No."
            name="ext"
            rules={[
              { required: true, message: "Please enter extension number" },
            ]}
          >
            <Input placeholder="Extension Number" />
          </Form.Item>
          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
              className="create-user-submit"
              style={{
                backgroundColor: "#1a237e",
                borderColor: "#1a237e",
                color: "#fff",
              }}
            >
              Create User
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
