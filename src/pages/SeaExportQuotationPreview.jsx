import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getToken } from "../auth";
import { downloadWithAuth } from "../utils/download";
import SeaExportQuotationView from "../components/SeaExportQuotationView";

export default function SeaExportQuotationPreview() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchQuotation = async () => {
      setLoading(true);
      setError(null);
      setData(null);

      const token = getToken();
      if (!token) {
        setError("No authentication token found. Please log in.");
        setLoading(false);
        return;
      }

      const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";
      const endpoint = `${API_URL}/api/quotations/export/${id}/preview`;

      try {
        const response = await fetch(endpoint, {
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        const jsonData = await response.json();
        setData(jsonData);
      } catch (err) {
        console.error("Fetch error:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchQuotation();
  }, [id]);

  if (loading) {
    return <div className="quotation-page">Loading quotation...</div>;
  }

  if (error || !data) {
    return (
      <div className="quotation-page">
        <div className="quotation-sheet">
          <h2 className="quotation-title">Error loading quotation</h2>
          <p>{error || "Data not found"}</p>
          <div className="quotation-actions">
            <button className="quotation-btn quotation-btn-primary" onClick={() => window.location.reload()}>
              Retry
            </button>
            <button className="quotation-btn quotation-btn-secondary" onClick={() => window.history.back()}>
              Back to List
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleDownload = async () => {
    const token = getToken();
    const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";
    try {
      await downloadWithAuth({
        url: `${API_URL}/api/quotations/export/${id}/download`,
        token,
        filename: `SeaExport_${data?.header?.quotationNo || id}.xlsx`,
      });
    } catch (err) {
      alert(err.message || "Download failed");
    }
  };

  return (
    <div className="quotation-page">
      <SeaExportQuotationView quotation={data} onDownload={handleDownload} />
    </div>
  );
}
