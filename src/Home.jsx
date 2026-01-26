import React from "react";
import { Typography, Card, Row, Col, Divider } from "antd";
import {
  FileTextOutlined,
  CheckCircleOutlined,
  UsergroupAddOutlined,
  ShoppingCartOutlined,
  ClockCircleOutlined,
} from "@ant-design/icons";

const { Title, Text } = Typography;

const stats = [
  // {
  //   label: "Total Quotations",
  //   value: 2,
  //   icon: <FileTextOutlined style={{ fontSize: 32, color: "#2563eb" }} />,
  //   color: "#e0f2fe",
  // },

  {
    label: "New Sea Export Inquiries",
    value: 11,
    icon: <UsergroupAddOutlined style={{ fontSize: 32, color: "#22c55e" }} />,
    color: "#dcfce7",
  },
  {
    label: "New Sea Import Inquiries",
    value: 11,
    icon: <UsergroupAddOutlined style={{ fontSize: 32, color: "#22c55e" }} />,
    color: "#dcfce7",
  },
  {
    label: "New Sea riangle Inquiries",
    value: 11,
    icon: <UsergroupAddOutlined style={{ fontSize: 32, color: "#22c55e" }} />,
    color: "#dcfce7",
  },
];

export default function Home({ name }) {
  return (
    <div
      style={{
        minHeight: "60vh",
        padding: "32px 0",
        background: "linear-gradient(90deg, #e0e7ff 0%, #f1f5f9 100%)",
      }}
    >
      <Card
        style={{
          margin: "0 auto",
          padding: 32,
          maxWidth: 520,
          width: "100%",
          textAlign: "center",
          borderRadius: 18,
          boxShadow: "0 4px 24px rgba(26,35,126,0.08)",
          background: "linear-gradient(90deg, #2563eb0a 0%, #fff 100%)",
        }}
      >
        <Title
          level={2}
          style={{ color: "#2563eb", marginBottom: 8, fontWeight: 700 }}
        >
          Welcome Sam!
        </Title>
        <Text style={{ fontSize: 18, color: "#64748b", fontWeight: 500 }}>
          Online Quotation - WICE Logistics.
        </Text>
      </Card>
      <Divider style={{ margin: "32px 0 24px 0", borderColor: "#2563eb22" }}>
        <Title
          level={4}
          style={{ color: "#2563eb", margin: 0, fontWeight: 600 }}
        >
          Dashboard
        </Title>
      </Divider>
      <Row
        gutter={[32, 32]}
        justify="center"
        style={{ maxWidth: 1200, margin: "0 auto" }}
      >
        {stats.map((stat, idx) => (
          <Col key={stat.label} xs={24} sm={12} md={8} lg={6} xl={4}>
            <Card
              bordered={false}
              style={{
                borderRadius: 16,
                background: stat.color,
                boxShadow: "0 2px 12px rgba(14,165,233,0.10)",
                textAlign: "center",
                padding: "24px 12px",
                minHeight: 140,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div style={{ marginBottom: 12 }}>{stat.icon}</div>
              <div style={{ fontSize: 28, fontWeight: 700, color: "#1e293b" }}>
                {stat.value}
              </div>
              <div style={{ fontSize: 15, color: "#334155", marginTop: 4 }}>
                {stat.label}
              </div>
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  );
}
