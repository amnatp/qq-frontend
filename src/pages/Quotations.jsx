
import React from "react";
import QuotationCard from "../components/QuotationCard";

export default function Quotations() {
  // Dummy data: 2 SEA_EXPORT, 2 SEA_IMPORT, 1 SEA_TRIANGLE
  const dummyQuotations = [
    {
      id: "1",
      type: "SEA_EXPORT",
      quotationNo: "Q-2026-001",
      subQuotationNo: "A1",
      status: "Pending",
      customerName: "Acme Corp",
      shipmentType: "FCL",
      effectiveDate: "2026-01-01",
      validDate: "2026-01-31"
    },
    {
      id: "2",
      type: "SEA_EXPORT",
      quotationNo: "Q-2026-004",
      subQuotationNo: "A2",
      status: "Approved",
      customerName: "Beta Shipping",
      shipmentType: "LCL",
      effectiveDate: "2026-02-01",
      validDate: "2026-02-28"
    },
    {
      id: "3",
      type: "SEA_IMPORT",
      quotationNo: "Q-2026-002",
      subQuotationNo: "B2",
      status: "Approved",
      customerName: "Globex Ltd",
      shipmentType: "LCL",
      effectiveDate: "2026-01-05",
      validDate: "2026-02-05"
    },
    {
      id: "4",
      type: "SEA_IMPORT",
      quotationNo: "Q-2026-005",
      subQuotationNo: "B3",
      status: "Draft",
      customerName: "Oceanic Inc",
      shipmentType: "FCL",
      effectiveDate: "2026-03-01",
      validDate: "2026-03-31"
    },
    {
      id: "5",
      type: "SEA_TRIANGLE",
      quotationNo: "Q-2026-003",
      subQuotationNo: "C3",
      status: "Draft",
      customerName: "Initech",
      shipmentType: "FCL",
      effectiveDate: "2026-01-10",
      validDate: "2026-02-10"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
      {dummyQuotations.map(q => (
        <QuotationCard key={q.type + q.id} quotation={q} />
      ))}
    </div>
  );
}
