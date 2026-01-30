import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getToken } from "../auth";

export default function TriangleAirFreightQuotationsList() {
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    const token = getToken();
    const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';
    fetch(`${API_URL}/api/air-triangle-quotations`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch quotations");
        return res.json();
      })
      .then((data) => setQuotations(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // Format date function
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (error)
    return <div className="p-8 text-center text-red-600">{error}</div>;
  if (!quotations.length)
    return (
      <div className="p-8 text-center text-gray-500">No quotations found.</div>
    );

  return (
    <div className="p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {quotations.map((q) => (
        <div
          key={q._id?.$oid || q._id || q.id}
          className="bg-white rounded-xl shadow border p-6 flex flex-col"
        >
          {/* Quotation Header */}
          <div className="mb-6">
            <div className="text-lg font-bold text-blue-600 mb-2">
              {q.quotationNo ||
                q.header?.quotationNo ||
                q.airHeader?.quotationNo ||
                q.importHeader?.quotationNo ||
                "No Quotation Number"}
            </div>
            <div className="text-sm text-gray-600 mb-4">
              Customer:{" "}
              <span className="font-medium text-gray-800">
                {q.customerName ||
                  q.header?.customerName ||
                  q.airHeader?.customerName ||
                  q.importHeader?.customerName ||
                  "N/A"}
              </span>
            </div>

            {/* Dates Information */}
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Effective Date:</span>
                <span className="font-medium">
                  {formatDate(
                    q.effectiveDate ||
                      q.header?.quotationEffective?.$date ||
                      q.header?.quotationEffective ||
                      q.airHeader?.quotationEffective?.$date ||
                      q.airHeader?.quotationEffective ||
                      q.importHeader?.quotationEffective?.$date ||
                      q.importHeader?.quotationEffective
                  )}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Valid Until:</span>
                <span className="font-medium">
                  {formatDate(
                    q.validDate ||
                      q.header?.quotationValid?.$date ||
                      q.header?.quotationValid ||
                      q.airHeader?.quotationValid?.$date ||
                      q.airHeader?.quotationValid ||
                      q.importHeader?.quotationValid?.$date ||
                      q.importHeader?.quotationValid
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* Status Badge */}
          {(q.status ||
            q.header?.quotationStatus ||
            q.airHeader?.quotationStatus ||
            q.importHeader?.quotationStatus) && (
            <div className="mb-6">
              <span
                className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                  (q.status ||
                    q.header?.quotationStatus ||
                    q.airHeader?.quotationStatus ||
                    q.importHeader?.quotationStatus) === "Confirmed"
                    ? "bg-green-100 text-green-800"
                    : (q.status ||
                        q.header?.quotationStatus ||
                        q.airHeader?.quotationStatus ||
                        q.importHeader?.quotationStatus) === "Pending"
                    ? "bg-yellow-100 text-yellow-800"
                    : "bg-gray-100 text-gray-800"
                }`}
              >
                {q.status ||
                  q.header?.quotationStatus ||
                  q.airHeader?.quotationStatus ||
                  q.importHeader?.quotationStatus}
              </span>
            </div>
          )}

          {/* Buttons Section */}
          <div className="flex gap-4 mt-auto pt-4 border-t">
            {/* <Link
              to={`/air-triangle-quotations/${q._id?.$oid || q._id || q.id}`}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors flex-1 text-center"
            >
              View Details
            </Link> */}
            <button
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors flex-1 flex items-center justify-center gap-2"
              onClick={async (e) => {
                e.preventDefault();
                const token = getToken();
                try {
                  const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';
                  const res = await fetch(
                    `${API_URL}/api/air-triangle-quotations/${q._id?.$oid || q._id || q.id}/download`,
                    {
                      headers: token
                        ? { Authorization: `Bearer ${token}` }
                        : {},
                    }
                  );
                  if (!res.ok) throw new Error("Failed to download");
                  const blob = await res.blob();
                  const url = window.URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `triangle_air_quotation_${
                    q.quotationNo ||
                    q.header?.quotationNo ||
                    q.airHeader?.quotationNo ||
                    q.importHeader?.quotationNo ||
                    q._id?.$oid ||
                    q.id
                  }.xlsx`;
                  document.body.appendChild(a);
                  a.click();
                  a.remove();
                  window.URL.revokeObjectURL(url);
                } catch (err) {
                  alert("Download failed: " + err.message);
                }
              }}
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              Download Excel
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}