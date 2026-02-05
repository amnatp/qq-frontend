
import React, { useEffect, useState } from "react";
import QuotationCard from "../components/QuotationCard";
import { getToken } from "../auth";
import { getProfile } from "../api";

export default function Quotations() {
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    async function fetchQuotations() {
      setLoading(true);
      setError("");
      try {
        const token = getToken();
        if (token) {
          try {
            const p = await getProfile(token);
            setProfile(p);
          } catch {
            setProfile(null);
          }
        }
        const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";
        const res = await fetch(`${API_URL}/api/quotations`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) throw new Error("Failed to fetch quotations");
        const data = await res.json();
        setQuotations(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message || "Failed to fetch quotations");
      } finally {
        setLoading(false);
      }
    }
    fetchQuotations();
  }, []);

  if (loading) {
    return <div className="p-10 text-center text-slate-600">Loading quotations...</div>;
  }

  if (error) {
    return <div className="p-10 text-center text-red-600">{error}</div>;
  }

  if (!quotations.length) {
    return (
      <div className="p-10 text-center text-slate-600">
        No quotations found for your access level.
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex items-end justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">All Quotations</h2>
          <p className="text-sm text-slate-500">Showing {quotations.length} quotations</p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {quotations.map((q) => (
          <QuotationCard
            key={`${q.type}-${q.id || q._id}`}
            quotation={q}
            userRole={profile?.userRole}
            userId={profile?._id}
          />
        ))}
      </div>
    </div>
  );
}
