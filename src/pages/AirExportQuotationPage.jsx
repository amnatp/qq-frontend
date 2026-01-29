import React, { useState } from "react";

function formatDate(date) {
  if (!date) return "-";
  const d = new Date(date);
  return isNaN(d) ? "-" : d.toLocaleDateString();
}

const emptyHeader = {
  dateOfIssue: "",
  timeOfIssue: "",
  quotationNo: "",
  subQuotationNo: "",
  quotationStatus: "",
  incoterm: "",
  quotationEffective: "",
  quotationValid: "",
  shipmentType: "",
  customerName: "",
  verticalCustomer: "",
  consignedShipmentBy: "",
  verticalConsigned: "",
  actualCustomer: "",
  verticalActual: "",
  attentionTitle: "",
  attentionName: "",
  attentionSurname: "",
  attentionNickname: "",
  phoneNumber: "",
  officeNumber: "",
  ext: "",
};

export default function AirExportQuotationPage() {
  const [header, setHeader] = useState(emptyHeader);
  const [airFreightRows, setAirFreightRows] = useState([]);
  const [localChargeRows, setLocalChargeRows] = useState([]);
  const [customsRows, setCustomsRows] = useState([]);
  const [transportRows, setTransportRows] = useState([]);
  const [othersRows, setOthersRows] = useState([]);
  const [creditTermDays, setCreditTermDays] = useState(0);
  const [footerRemarksText, setFooterRemarksText] = useState("");
  const [signatureProposed, setSignatureProposed] = useState({ name: "", company: "", phoneNo: "", officeNo: "", ext: "" });
  const [signatureApproved, setSignatureApproved] = useState({ name: "", company: "", phoneNo: "", officeNo: "", ext: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function handleHeaderChange(e) {
    setHeader({ ...header, [e.target.name]: e.target.value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    fetch("/api/air-export-quotations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        airHeader: header,
        airFreight: { rows: airFreightRows },
        localCharge: { rows: localChargeRows },
        customsClearance: { rows: customsRows },
        transportCharge: { rows: transportRows },
        othersCharge: { rows: othersRows },
        creditTermDays,
        footerRemarksText,
        signatureProposed,
        signatureApproved,
      }),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to save");
        return res.json();
      })
      .then(() => setSuccess("Quotation saved!"))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  // ...You would add table row add/remove logic and UI for each section, similar to your SEA Export form...

  return (
    <form className="p-8 max-w-5xl mx-auto" onSubmit={handleSubmit}>
      <h1 className="text-2xl font-bold mb-4">Air Export Quotation</h1>
      {/* Header fields */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        {Object.keys(header).map((key) => (
          <div key={key}>
            <label className="block text-sm font-medium text-gray-700">{key}</label>
            <input
              className="mt-1 block w-full border border-gray-300 rounded px-2 py-1"
              name={key}
              value={header[key]}
              onChange={handleHeaderChange}
            />
          </div>
        ))}
      </div>
      {/* ...Add tables for airFreightRows, localChargeRows, customsRows, transportRows, othersRows... */}
      <div className="mb-4">
        <label className="block text-sm font-medium">Credit Term Days</label>
        <input type="number" className="mt-1 block w-32 border border-gray-300 rounded px-2 py-1" value={creditTermDays} onChange={e => setCreditTermDays(e.target.value)} />
      </div>
      <div className="mb-4">
        <label className="block text-sm font-medium">Footer Remarks</label>
        <textarea className="mt-1 block w-full border border-gray-300 rounded px-2 py-1" value={footerRemarksText} onChange={e => setFooterRemarksText(e.target.value)} />
      </div>
      {/* ...Signature fields... */}
      <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded" disabled={loading}>
        {loading ? "Saving..." : "Submit Quotation"}
      </button>
      {error && <div className="text-red-600 mt-2">{error}</div>}
      {success && <div className="text-green-600 mt-2">{success}</div>}
    </form>
  );
}
