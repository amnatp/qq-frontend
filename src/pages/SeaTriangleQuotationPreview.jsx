import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getToken } from "../auth";
import { downloadWithAuth } from "../utils/download";
import SeaExportQuotationView from "../components/SeaExportQuotationView";

function normalizeTriangleQuotationForPreview(quotation) {
  if (!quotation) return quotation;
  return {
    ...quotation,
    header: quotation.triangleHeader || quotation.header || {},
    oceanFreight:
      quotation.triangleOceanFreight || quotation.oceanFreight || {},
    localCharge: quotation.triangleLocalCharge || quotation.localCharge || {},
    customsClearance:
      quotation.triangleCustomsClearance || quotation.customsClearance || {},
    transportCharge:
      quotation.triangleTransportCharge || quotation.transportCharge || {},
    othersCharge:
      quotation.triangleOthersCharge || quotation.othersCharge || {},
  };
}

export default function SeaTriangleQuotationPreview() {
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
        const res = await fetch(`${API_URL}/api/quotations/triangle/${id}/preview`, {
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
        url: `${API_URL}/api/quotations/triangle/${id}/download`,
        token,
        filename: `SeaTriangle_${quotation?.triangleHeader?.quotationNo || id}.xlsx`,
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
        quotation={normalizeTriangleQuotationForPreview(quotation)}
        onDownload={handleDownload}
        title="Sea Triangle Quotation"
      />
    </div>
  );
}
