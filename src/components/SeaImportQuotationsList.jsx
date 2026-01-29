import React, { useEffect, useState } from "react";
import { getToken } from "../auth";

const API_URL = "http://localhost:4000/api/sea-import-quotations?type=IMPORT";

export default function SeaImportQuotationsList() {
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    fetch(API_URL, {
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

  if (loading) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  if (error) {
    return <div className="p-8 text-center text-red-600">{error}</div>;
  }

  if (!quotations.length) {
    return <div className="p-8 text-center text-gray-500">No quotations found.</div>;
  }

  return (
    <div className="p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {quotations.map((q) => (
        <div
          key={q.id}
          className="bg-white rounded-xl shadow border p-6 flex flex-col items-center"
        >
          <div className="text-lg font-bold mb-2">
            Quotation No: {q.quotationNo}
          </div>
          <div className="flex gap-4 mt-4">
            <button
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              onClick={() => window.location.href = `/sea-import-quotations/${q.id}`}
            >
              View
            </button>
            <button
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              onClick={async () => {
                try {
                  const res = await fetch(`http://localhost:4000/api/quotations/import/${q.id}/download`, {
                    headers: {
                      Authorization: `Bearer ${getToken()}`,
                    },
                  });
                  if (!res.ok) throw new Error("Failed to download file");
                  const blob = await res.blob();
                  const url = window.URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `import_quotation_${q.quotationNo || q.id}.xlsx`;
                  document.body.appendChild(a);
                  a.click();
                  a.remove();
                  window.URL.revokeObjectURL(url);
                } catch (err) {
                  alert("Download failed: " + err.message);
                }
              }}
            >
              Download
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
