import React, { useEffect, useState } from "react";
import QuotationCard from "../components/QuotationCard";

export default function Quotations() {
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchQuotations() {
      setLoading(true);
      try {
        const { getToken } = await import("../auth");
        const token = getToken();
        const res = await fetch("http://localhost:4000/api/quotations?type=ALL", {
          headers: { Authorization: `Bearer ${token}` }
        });
        const contentType = res.headers.get("content-type");
        if (!res.ok) {
          // Try to parse JSON error, else fallback
          if (contentType && contentType.includes("application/json")) {
            const errData = await res.json();
            throw new Error(errData.error || errData.message || "Failed to fetch quotations");
          } else {
            const text = await res.text();
            throw new Error("Server error: " + text.slice(0, 120));
          }
        }
        if (!contentType || !contentType.includes("application/json")) {
          const text = await res.text();
          throw new Error("Unexpected server response (not JSON): " + text.slice(0, 120));
        }
        const data = await res.json();
        setQuotations(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchQuotations();
  }, []);

  if (loading) return <div>Loading...</div>;
  if (error) return <div className="text-red-600">{error}</div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
      {quotations.map(q => (
        <QuotationCard key={q.type + q.id} quotation={q} />
      ))}
    </div>
  );
}
