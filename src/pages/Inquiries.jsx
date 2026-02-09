import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getToken } from "../auth";

const INQUIRY_API_URL =
  import.meta.env.VITE_RATERUNNER_INQUIRY_URL ||
  "https://raterunner.wicesupplychain.com/api/inquiry";
const INQUIRY_STATUS = "waiting quotation";
const INQUIRY_DISABLED = "0";
const PAGE_SIZE = 6;

function formatDate(dateString) {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return String(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function resolveInquiryPath(mode) {
  const value = String(mode || "").toLowerCase();
  if (value.includes("sea export")) return "/sea-export";
  if (value.includes("sea import")) return "/sea-import";
  if (value.includes("sea triangle")) return "/sea-triangle";
  return null;
}

export default function Inquiries() {
  const navigate = useNavigate();
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const token = import.meta.env.VITE_RATERUNNER_TOKEN || getToken();
        const url = new URL(INQUIRY_API_URL);
        url.searchParams.set("inq_status", INQUIRY_STATUS);
        url.searchParams.set("inq_disable", INQUIRY_DISABLED);
        const res = await fetch(url.toString(), {
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });
        if (!res.ok) {
          let message = "Failed to fetch inquiries";
          try {
            const json = await res.json();
            message = json?.message || json?.error || message;
          } catch {
            // ignore JSON parse errors
          }
          throw new Error(message);
        }
        const data = await res.json();
        if (!cancelled) {
          setInquiries(Array.isArray(data) ? data : []);
          setPage(1);
        }
      } catch (err) {
        if (!cancelled) setError(err.message || "Failed to fetch inquiries");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const totalPages = Math.max(1, Math.ceil(inquiries.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedInquiries = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return inquiries.slice(start, start + PAGE_SIZE);
  }, [currentPage, inquiries]);

  const handleCreateQuotation = (inquiry) => {
    const target = resolveInquiryPath(inquiry?.inq_mode);
    if (!target) return;
    navigate(target, {
      state: {
        inquiry: {
          inqNo: inquiry?.inq_no,
          customerName: inquiry?.cus_name,
        },
      },
    });
  };

  if (loading) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  if (error) {
    return <div className="p-8 text-center text-red-600">{error}</div>;
  }

  if (!inquiries.length) {
    return (
      <div className="p-8 text-center text-gray-500">No inquiries found.</div>
    );
  }

  return (
    <>
      <h2 className="text-2xl font-bold mb-6 text-blue-800 pt-4 pl-4">
        Inquiries
      </h2>
      <div className="p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {pagedInquiries.map((inq) => {
          const polCountry =
            inq?.pol_port_country_id || inq?.port_country_id || "N/A";
          const podCountry = inq?.pod_port_country_id || "N/A";
          return (
            <div
              key={inq?.inq_uuid || inq?.inq_no}
              className="bg-white rounded-xl shadow border p-6 flex flex-col"
            >
              <div className="mb-4">
                <div className="text-sm text-gray-600">
                  Inquiry Date:{" "}
                  <span className="font-medium">
                    {formatDate(inq?.inq_date)}
                  </span>
                </div>
              </div>
              <div className="space-y-2 text-sm text-gray-700">
                <div>
                  Customer:{" "}
                  <span className="font-medium text-gray-900">
                    {inq?.cus_name || "N/A"}
                  </span>
                </div>
                <div>Mobile: {inq?.cus_mobile || "N/A"}</div>
                <div>Email: {inq?.cus_mail || "N/A"}</div>
                <div>
                  POL: {inq?.pol_port_name || "N/A"} ({polCountry})
                </div>
                <div>
                  POD: {inq?.pod_port_name || "N/A"} ({podCountry})
                </div>
              </div>
              <div className="mt-5 pt-4 border-t flex gap-3">
                <button
                  type="button"
                  className="flex-1 px-4 py-2 bg-[#1a237e] text-white rounded hover:bg-[#00bcd4] transition-colors disabled:opacity-50"
                  onClick={() => handleCreateQuotation(inq)}
                  disabled={!resolveInquiryPath(inq?.inq_mode)}
                >
                  Create Quotation
                </button>
              </div>
            </div>
          );
        })}
      </div>
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 pb-8">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-3 py-1 rounded border text-sm disabled:opacity-50"
          >
            Prev
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPage(p)}
              className={`px-3 py-1 rounded border text-sm ${
                p === currentPage
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-gray-700"
              }`}
            >
              {p}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="px-3 py-1 rounded border text-sm disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </>
  );
}
