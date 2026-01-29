import React from "react";
import SeaImportQuotationsList from "../components/SeaImportQuotationsList";

export default function SeaImportQuotationsMenuPage() {
  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-6 text-blue-800">Sea Import Quotations</h2>
      <SeaImportQuotationsList />
    </div>
  );
}
