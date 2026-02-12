import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getToken } from "../auth";
import AirExportQuotationView from "../components/AirExportQuotationView";
import { downloadWithAuth } from "../utils/download";

export default function AirExportQuotationPreview() {
  const { id } = useParams();
  const [quotation, setQuotation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    const token = getToken();
    const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";
    fetch(`${API_URL}/api/air-export-quotations/${id}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((res) => {
        if (!res.ok) throw new Error("Not found");
        return res.json();
      })
      .then((data) => setQuotation(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="quotation-page">Loading...</div>;
  if (error) return <div className="quotation-page">{error}</div>;
  if (!quotation) return null;

  const handleDownload = async () => {
    const token = getToken();
    const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";
    try {
      await downloadWithAuth({
        url: `${API_URL}/api/quotations/air-export/${id}/download`,
        token,
        filename: `AirExport_${quotation?.airHeader?.quotationNo || id}.xlsx`,
      });
    } catch (err) {
      alert(err.message || "Download failed");
    }
  };

  return (
    <div className="quotation-page">
      <AirExportQuotationView quotation={quotation} onDownload={handleDownload} />
    </div>
  );
}
