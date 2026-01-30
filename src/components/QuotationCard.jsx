import React from "react";

const typeLabels = {
  SEA_EXPORT: "SEA EXPORT",
  SEA_IMPORT: "SEA IMPORT",
  SEA_TRIANGLE: "SEA TRIANGLE"
};

export default function QuotationCard({ quotation }) {
  const { id, type, quotationNo, subQuotationNo, status, customerName, shipmentType, effectiveDate, validDate } = quotation;

  const CLIENT_URL = import.meta.env.VITE_CLIENT_URL || 'http://localhost:5174';
  const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';
  const handlePreview = () => {
    window.open(`${CLIENT_URL}/quotations/${type.toLowerCase().replace("sea_","")}/${id}`, "_blank");
  };

  const handleDownload = () => {
    window.open(`${API_URL}/api/sea-export-quotations/${id}/download`, "_blank");
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-5 flex flex-col gap-2 border border-gray-200">
      <div className="flex items-center justify-between">
        <span className="font-bold text-lg">{quotationNo}</span>
        <span className={`px-2 py-1 rounded text-xs font-semibold ${type === "SEA_EXPORT" ? "bg-blue-100 text-blue-800" : type === "SEA_IMPORT" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}`}>{typeLabels[type]}</span>
      </div>
      <div className="text-gray-600 text-sm">Sub Quotation: {subQuotationNo}</div>
      <div className="text-gray-600 text-sm">Status: <span className="font-semibold">{status}</span></div>
      <div className="text-gray-600 text-sm">Customer: {customerName}</div>
      <div className="text-gray-600 text-sm">Shipment Type: {shipmentType}</div>
      <div className="text-gray-600 text-sm">Effective: {effectiveDate}</div>
      <div className="text-gray-600 text-sm">Valid: {validDate}</div>
      <div className="flex gap-2 mt-3">
        <button onClick={handlePreview} className="flex-1 py-2 bg-blue-700 text-white rounded hover:bg-blue-900 font-semibold">Preview</button>
        <button onClick={() => window.open(`https://online-quotation-backend.vercel.app/api/sea-export-quotations/${id}/download`, "_blank")} className="flex-1 py-2 bg-green-600 text-white rounded hover:bg-green-800 font-semibold">Download</button>
      </div>
    </div>
  );
}
