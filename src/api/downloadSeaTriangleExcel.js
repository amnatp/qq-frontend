// Utility to download SEA TRIANGLE Excel from backend
const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';
export async function downloadSeaTriangleExcel(quotationId) {
  const res = await fetch(`${API_URL}/api/sea-triangle-quotations/${quotationId}/download`, {
    method: "GET",
    headers: {
      // Add auth header if needed
    },
  });
  if (!res.ok) throw new Error("Failed to download Excel");
  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `SEA_TRIANGLE_QUOTATION_${quotationId}.xlsx`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}
