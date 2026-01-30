import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getToken } from "../auth";

export default function AirImportQuotationPreview() {
  const { id } = useParams();
  const [quotation, setQuotation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    const token = getToken();
    const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';
    fetch(`${API_URL}/api/air-import-quotations/${id}`, {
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

  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (error) return <div className="p-8 text-center text-red-600">{error}</div>;
  if (!quotation) return <div className="p-8 text-center text-gray-500">Quotation not found.</div>;

  // For now, just show JSON. You can replace with a styled preview as needed.
  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Air Import Quotation Preview</h1>
      <pre className="bg-gray-100 p-4 rounded border text-xs overflow-x-auto">{JSON.stringify(quotation, null, 2)}</pre>
      <button
        className="mt-4 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
        onClick={async () => {
          const token = getToken();
          try {
            const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';
            const res = await fetch(`${API_URL}/api/air-import-quotations/${id}/download`, {
              headers: token ? { "Authorization": `Bearer ${token}` } : {}
            });
            if (!res.ok) throw new Error("Failed to download");
            const blob = await res.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `AirImportQuotation_${quotation.header?.quotationNo || id}.xlsx`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);
          } catch (err) {
            alert("Download failed: " + err.message);
          }
        }}
      >
        Download Excel
      </button>
    </div>
  );
}
