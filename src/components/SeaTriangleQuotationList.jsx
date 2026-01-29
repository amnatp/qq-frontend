import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function SeaTriangleQuotationList() {
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchQuotations() {
      setLoading(true);
      try {
        const res = await fetch("/api/sea-triangle-quotations");
        const data = await res.json();
        setQuotations(data || []);
      } catch (err) {
        setQuotations([]);
      }
      setLoading(false);
    }
    fetchQuotations();
  }, []);

  const handleView = (id) => {
    navigate(`/sea-triangle-quotation/${id}`);
  };

  const handleDownload = async (id) => {
    try {
      const res = await fetch(`/api/sea-triangle-quotations/${id}/excel`);
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `SeaTriangleQuotation_${id}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (err) {
      alert("Failed to download Excel file.");
    }
  };

  if (loading) return <div className="p-8 text-center">Loading...</div>;

  if (!quotations.length)
    return <div className="p-8 text-center">No Sea Triangle Quotations found.</div>;

  return (
    <div className="p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {quotations.map((q) => (
        <div
          key={q._id}
          className="bg-white shadow-lg rounded-lg p-6 flex flex-col justify-between border border-blue-100 hover:shadow-xl transition-shadow"
        >
          <div>
            <h3 className="text-lg font-bold mb-2 text-blue-700">
              {q.triangleHeader?.quotationNumber || "No Quotation Number"}
            </h3>
            <div className="mb-1 text-gray-700">
              <span className="font-semibold">Customer:</span> {q.triangleHeader?.customerName || "-"}
            </div>
            <div className="mb-1 text-gray-700">
              <span className="font-semibold">POL:</span> {q.triangleHeader?.pol || "-"}
            </div>
            <div className="mb-1 text-gray-700">
              <span className="font-semibold">POD:</span> {q.triangleHeader?.pod || "-"}
            </div>
            <div className="mb-1 text-gray-700">
              <span className="font-semibold">Date:</span> {q.triangleHeader?.quotationDate ? new Date(q.triangleHeader.quotationDate).toLocaleDateString() : "-"}
            </div>
            <div className="mb-1 text-gray-700">
              <span className="font-semibold">Salesperson:</span> {q.triangleHeader?.salesPerson || "-"}
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
              onClick={() => handleView(q._id)}
            >
              View
            </button>
            <button
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition"
              onClick={() => handleDownload(q._id)}
            >
              Download
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
