import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getToken } from "../auth";
import SeaExportQuotationView from "../components/SeaExportQuotationView";
import { downloadWithAuth } from "../utils/download";

function normalizeImportQuotationForPreview(quotation) {
  if (!quotation) return quotation;
  return {
    ...quotation,
    header: quotation.importHeader || quotation.header || {},
    oceanFreight: quotation.oceanFreight || {},
    localCharge: quotation.localCharge || {},
    customsClearance: quotation.customsClearance || {},
    transportCharge: quotation.transportCharge || {},
    othersCharge: quotation.othersCharge || {},
  };
}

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
      await downloadWithAuth({
        url: `${API_URL}/api/quotations/import/${id}/download`,
        token,
        filename: `SeaImport_${quotation?.importHeader?.quotationNo || id}.xlsx`,
      });
    } catch (err) {
      alert(err.message || "Download failed");
    }
  };

  if (loading) return <div className="quotation-page">Loading...</div>;
  if (error) return <div className="quotation-page">{error}</div>;
  if (!quotation) return <div className="quotation-page">Quotation not found.</div>;

  return (
    <div className="quotation-page">
      <SeaExportQuotationView
        quotation={normalizeImportQuotationForPreview(quotation)}
        onDownload={handleDownload}
        title="Sea Import Quotation"
      />
    </div>
  );
}
