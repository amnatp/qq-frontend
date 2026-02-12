import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getToken } from "../auth";
import AirTriangleQuotationView from "../components/AirTriangleQuotationView";
import { downloadWithAuth } from "../utils/download";

export default function TriangleAirFreightQuotationPreview() {
  const { id } = useParams();
  const [quotation, setQuotation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    const token = getToken();
    const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';
    fetch(`${API_URL}/api/air-triangle-quotations/${id}`, {
      headers: token ? { "Authorization": `Bearer ${token}` } : {}
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch quotation");
        return res.json();
      })
      .then((data) => setQuotation(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDownload = async () => {
    const token = getToken();
    try {
      const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';
      await downloadWithAuth({
        url: `${API_URL}/api/quotations/air-triangle/${id}/download`,
        token,
        filename: `TriangleAirQuotation_${quotation?.header?.quotationNo || id}.xlsx`,
      });
    } catch (err) {
      alert("Download failed: " + err.message);
    }
  };

  if (loading) return <div className="quotation-page">Loading...</div>;
  if (error) return <div className="quotation-page">{error}</div>;
  if (!quotation) return <div className="quotation-page">Quotation not found.</div>;

  return (
    <div className="quotation-page">
      <AirTriangleQuotationView quotation={quotation} onDownload={handleDownload} />
    </div>
  );
}
