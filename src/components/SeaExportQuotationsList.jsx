import React, { useEffect, useState } from "react";
import { getToken } from "../auth";

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

export default function SeaExportQuotationsList() {
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    fetch(`${API_URL}/api/sea-triangle-quotations?type=EXPORT`, {
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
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

  if (loading) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  if (error) {
    return <div className="p-8 text-center text-red-600">{error}</div>;
  }

  if (!quotations.length) {
    return (
      <div className="p-8 text-center text-gray-500">No quotations found.</div>
    );
  }

  return (
    <>
    <h2 className="text-2xl font-bold mb-6 text-blue-800 pt-4 pl-4 ">Sea Export Quotations</h2>
    <div className="p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

      {quotations.map((q) => (
        <div
          key={q._id?.$oid || q._id || q.id}
          className="bg-white rounded-xl shadow border p-6 flex flex-col"
        >
          {/* Quotation Header */}
          <div className="mb-6">
            <div className="text-lg font-bold text-blue-600 mb-2">
              {q.quotationNo || q.header?.quotationNo || "No Quotation Number"}
            </div>
            <div className="text-sm text-gray-600 mb-4">
              Customer:{" "}
              <span className="font-medium text-gray-800">
                {q.customerName || q.header?.customerName || "N/A"}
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
                      q.header?.quotationEffective
                  )}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Valid Until:</span>
                <span className="font-medium">
                  {formatDate(
                    q.validDate ||
                      q.header?.quotationValid?.$date ||
                      q.header?.quotationValid
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* Status Badge */}
          {(q.status || q.header?.quotationStatus) && (
            <div className="mb-6">
              <span
                className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                  (q.status || q.header?.quotationStatus) === "Confirmed"
                    ? "bg-green-100 text-green-800"
                    : (q.status || q.header?.quotationStatus) === "Pending"
                      ? "bg-yellow-100 text-yellow-800"
                      : "bg-gray-100 text-gray-800"
                }`}
              >
                {q.status || q.header?.quotationStatus}
              </span>
            </div>
          )}

          {/* Buttons Section */}
          <div className="flex gap-4 mt-auto pt-4 border-t">
            {/* <button
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors flex-1"
              onClick={() =>
                (window.location.href = `/sea-export-quotations/${
                  q._id?.$oid || q._id || q.id
                }`)
              }
            >
              View Details
            </button> */}
            <button
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors flex-1 flex items-center justify-center gap-2"
              onClick={async () => {
                try {
                  const res = await fetch(
                    `${API_URL}/api/quotations/export/${
                      q._id?.$oid || q._id || q.id
                    }/download`,
                    {
                      headers: {
                        Authorization: `Bearer ${getToken()}`,
                      },
                    }
                  );
                  if (!res.ok) throw new Error("Failed to download file");
                  const blob = await res.blob();
                  const url = window.URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `export_quotation_${
                    q.quotationNo || q.header?.quotationNo || q._id?.$oid || q.id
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
    </>
  );
}