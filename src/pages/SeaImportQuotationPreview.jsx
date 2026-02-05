import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getToken } from "../auth";
import SeaImportQuotationView from "../components/SeaImportQuotationView";

export default function SeaImportQuotationPreview() {
  const { id } = useParams();
  const [quotation, setQuotation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchQuotation() {
      setLoading(true);
      setError("");
      const token = getToken();
      const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";
      try {
        const res = await fetch(`${API_URL}/api/quotations/import/${id}/preview`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) throw new Error("Failed to fetch quotation");
        const data = await res.json();
        setQuotation(data);
      } catch (err) {
        setError(err.message || "Failed to fetch quotation");
      } finally {
        setLoading(false);
      }
    }
    fetchQuotation();
  }, [id]);

  const handleDownload = async () => {
    const token = getToken();
    const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";
    try {
      const res = await fetch(`${API_URL}/api/quotations/import/${id}/download`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error("Download failed");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `SeaImport_${quotation?.importHeader?.quotationNo || id}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert(err.message || "Download failed");
    }
  };

  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (error) return <div className="p-8 text-center text-red-600">{error}</div>;
  if (!quotation) return <div className="p-8 text-center text-gray-500">Quotation not found.</div>;

  return (
    <div className="p-8">
      <SeaImportQuotationView quotation={quotation} onDownload={handleDownload} />
    </div>
  );
}
