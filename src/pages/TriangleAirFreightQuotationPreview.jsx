import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getToken } from "../auth";
import AirTriangleQuotationView from "../components/AirTriangleQuotationView";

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
      const res = await fetch(`${API_URL}/api/air-triangle-quotations/${id}/download`, {
        headers: token ? { "Authorization": `Bearer ${token}` } : {}
      });
      if (!res.ok) throw new Error("Failed to download");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `TriangleAirQuotation_${quotation?.header?.quotationNo || id}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert("Download failed: " + err.message);
    }
  };

  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (error) return <div className="p-8 text-center text-red-600">{error}</div>;
  if (!quotation) return <div className="p-8 text-center text-gray-500">Quotation not found.</div>;

  return (
    <div className="p-8">
      <AirTriangleQuotationView quotation={quotation} onDownload={handleDownload} />
    </div>
  );
}
