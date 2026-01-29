import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

function formatDate(date) {
  if (!date) return "-";
  const d = new Date(date);
  return isNaN(d) ? "-" : d.toLocaleDateString();
}

export default function AirExportQuotationPreview() {
  const { id } = useParams();
  const [quotation, setQuotation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    fetch(`/api/air-export-quotations/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Not found");
        return res.json();
      })
      .then((data) => setQuotation(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (error) return <div className="p-8 text-center text-red-600">{error}</div>;
  if (!quotation) return null;

  // Render a simple preview (expand as needed)
  return (
    <div className="p-8 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Air Export Quotation Preview</h1>
      <pre className="bg-gray-100 p-4 rounded overflow-x-auto text-xs">{JSON.stringify(quotation, null, 2)}</pre>
      <a
        href={`/api/air-export-quotations/${id}/download`}
        className="inline-block mt-4 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
        target="_blank"
        rel="noopener noreferrer"
      >
        Download Excel
      </a>
    </div>
  );
}
