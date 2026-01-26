import React, { useEffect, useState } from "react";
import ExportPreview from "./previewTemplates/ExportPreview";
import ImportPreview from "./previewTemplates/ImportPreview";
import TrianglePreview from "./previewTemplates/TrianglePreview";

export default function QuotationPreviewPage({ type, id }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPreview() {
      setLoading(true);
      try {
        const { getToken } = await import("../auth");
        const token = getToken();
        const res = await fetch(`/api/quotations/${type}/${id}/preview`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) throw new Error("Failed to fetch preview");
        const doc = await res.json();
        setData(doc);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchPreview();
  }, [type, id]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div className="text-red-600">{error}</div>;
  if (!data) return null;

  if (type === "export") return <ExportPreview data={data} />;
  if (type === "import") return <ImportPreview data={data} />;
  if (type === "triangle") return <TrianglePreview data={data} />;
  return <div>Unknown type</div>;
}
