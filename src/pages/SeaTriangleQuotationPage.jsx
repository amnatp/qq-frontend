import React from "react";

// Wice Logistics color palette and font
const WICE_COLORS = {
  primary: "#005BAC",
  secondary: "#00ADEF",
  accent: "#F9B233",
  background: "#F4F8FB",
  border: "#E0E6ED",
  text: "#222B45",
  error: "#E53935",
};
const FONT_FAMILY = 'Inter, "Segoe UI", Arial, sans-serif';
// --- Section: Header ---
import QuotationHeaderTriangle from "../components/QuotationHeaderTriangle.jsx";

// --- Section: Internal Notes ---

// --- Section: Ocean Freight Table ---
function OceanFreightTriangleTable({ data, setData }) {
  // Data shape: { rows: [...], remarks: string }
  const emptyRow = {
    originPortCode: "",
    originPortName: "",
    destinationPortCode: "",
    destinationPortName: "",
    via: "",
    finalDestination: "",
    currency: "USD",
    rates: { "20": "", "40": "", "45": "", "LCL": "" },
    containerType: "",
    shippingLine: "",
    transitTime: "",
    freetimeDEM: "",
    freetimeDET: "",
    effectiveRate: "",
    validityRate: "",
    inquiryNo: "",
    remarks: ""
  };
  function addRow() {
    setData(d => ({ ...d, rows: [...(d.rows || []), { ...emptyRow }] }));
  }
  function removeRow(idx) {
    setData(d => ({ ...d, rows: d.rows.length > 1 ? d.rows.filter((_, i) => i !== idx) : d.rows }));
  }
  function updateCell(idx, field, value) {
    setData(d => ({ ...d, rows: d.rows.map((row, i) => i === idx ? { ...row, [field]: value } : row) }));
  }
  function updateRates(idx, type, value) {
    setData(d => ({ ...d, rows: d.rows.map((row, i) => i === idx ? { ...row, rates: { ...row.rates, [type]: value } } : row) }));
  }
  return (
    <section className="mb-6 relative">
      <div className="flex justify-between items-center mb-2">
        <h3 className="font-semibold text-lg mb-0">Ocean Freight Charge (Triangle)</h3>
        <button type="button" onClick={addRow} className="px-3 py-1 bg-[#1a237e] text-white rounded hover:bg-wice-accent">+ Add Row</button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border border-gray-300 text-sm" style={{ tableLayout: "fixed", borderCollapse: "collapse", minWidth: 1800 }}>
          <thead className="bg-blue-100 sticky top-0 z-10">
            <tr>
              <th rowSpan={2} style={{ width: 110 }}>Origin Port Code</th>
              <th rowSpan={2} style={{ width: 160 }}>Origin Port Name</th>
              <th rowSpan={2} style={{ width: 110 }}>Destination Port Code</th>
              <th rowSpan={2} style={{ width: 160 }}>Destination Port Name</th>
              <th rowSpan={2} style={{ width: 90 }}>Via</th>
              <th rowSpan={2} style={{ width: 140 }}>Final Destination</th>
              <th rowSpan={2} style={{ width: 80 }}>Currency</th>
              <th colSpan={4} style={{ width: 300 }}>Rates</th>
              <th rowSpan={2} style={{ width: 120 }}>Container Type</th>
              <th rowSpan={2} style={{ width: 140 }}>Shipping Line</th>
              <th rowSpan={2} style={{ width: 110 }}>Transit Time (T/T)</th>
              <th colSpan={2} style={{ width: 140 }}>Freetime (Day)</th>
              <th rowSpan={2} style={{ width: 120 }}>Effective Rate</th>
              <th rowSpan={2} style={{ width: 120 }}>Validity Rate</th>
              <th rowSpan={2} style={{ width: 120 }}>Inquiry No.</th>
              <th rowSpan={2} style={{ width: 180 }}>Remarks</th>
              <th rowSpan={2} style={{ width: 50 }}></th>
            </tr>
            <tr>
              <th style={{ width: 70 }}>20'</th>
              <th style={{ width: 70 }}>40'</th>
              <th style={{ width: 70 }}>45'</th>
              <th style={{ width: 70 }}>LCL</th>
              <th style={{ width: 70 }}>DEM</th>
              <th style={{ width: 70 }}>DET</th>
            </tr>
          </thead>
          <tbody>
            {(data.rows || []).map((row, i) => (
              <tr key={i}>
                <td><input value={row.originPortCode} onChange={e => updateCell(i, "originPortCode", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                <td><input value={row.originPortName} onChange={e => updateCell(i, "originPortName", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                <td><input value={row.destinationPortCode} onChange={e => updateCell(i, "destinationPortCode", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                <td><input value={row.destinationPortName} onChange={e => updateCell(i, "destinationPortName", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                <td><input value={row.via} onChange={e => updateCell(i, "via", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                <td><input value={row.finalDestination} onChange={e => updateCell(i, "finalDestination", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                <td><input value={row.currency} onChange={e => updateCell(i, "currency", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                <td><input type="number" value={row.rates["20"]} onChange={e => updateRates(i, "20", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600 text-right" /></td>
                <td><input type="number" value={row.rates["40"]} onChange={e => updateRates(i, "40", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600 text-right" /></td>
                <td><input type="number" value={row.rates["45"]} onChange={e => updateRates(i, "45", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600 text-right" /></td>
                <td><input type="number" value={row.rates["LCL"]} onChange={e => updateRates(i, "LCL", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600 text-right" /></td>
                <td><input value={row.containerType} onChange={e => updateCell(i, "containerType", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                <td><input value={row.shippingLine} onChange={e => updateCell(i, "shippingLine", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                <td><input value={row.transitTime} onChange={e => updateCell(i, "transitTime", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                <td><input value={row.freetimeDEM} onChange={e => updateCell(i, "freetimeDEM", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                <td><input value={row.freetimeDET} onChange={e => updateCell(i, "freetimeDET", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                <td><input type="date" value={row.effectiveRate} onChange={e => updateCell(i, "effectiveRate", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                <td><input type="date" value={row.validityRate} onChange={e => updateCell(i, "validityRate", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                <td><input value={row.inquiryNo} onChange={e => updateCell(i, "inquiryNo", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                <td><input value={row.remarks} onChange={e => updateCell(i, "remarks", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                <td><button type="button" onClick={() => removeRow(i)} disabled={data.rows.length === 1} className="px-2 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200 disabled:opacity-50">🗑</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-2 text-sm text-gray-700">Remarks: <span className="font-normal">***Any cancellation/ amend/ no show is subject to additional charges once booking is made***</span></div>
    </section>
  );
}

// --- Section: Local/Customs/Others Charge Table ---
function ChargeTableTriangle({ title, data, setData, showContainerType = false, showUnit = false, remarksDefault = "" }) {
  // Data shape: { rows: [...], remarks: string }
  const emptyRow = {
    code: "",
    name: "",
    currency: "THB",
    rates: { "20": "", "40": "", "45": "", "LCL": "" },
    containerType: "",
    unit: "",
    remarks: ""
  };
  function addRow() {
    setData(d => ({ ...d, rows: [...(d.rows || []), { ...emptyRow }] }));
  }
  function removeRow(idx) {
    setData(d => ({ ...d, rows: d.rows.length > 1 ? d.rows.filter((_, i) => i !== idx) : d.rows }));
  }
  function updateCell(idx, field, value) {
    setData(d => ({ ...d, rows: d.rows.map((row, i) => i === idx ? { ...row, [field]: value } : row) }));
  }
  function updateRates(idx, type, value) {
    setData(d => ({ ...d, rows: d.rows.map((row, i) => i === idx ? { ...row, rates: { ...row.rates, [type]: value } } : row) }));
  }
  return (
    <section className="mb-6">
      <div className="flex justify-between items-center mb-2">
        <h3 className="font-semibold text-lg mb-0">{title}</h3>
        <button type="button" onClick={addRow} className="px-3 py-1 bg-[#1a237e] text-white rounded hover:bg-wice-accent">+ Add Row</button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border border-gray-300 text-sm" style={{ tableLayout: "fixed", borderCollapse: "collapse", minWidth: 1200 }}>
          <thead className="bg-blue-100 sticky top-0 z-10">
            <tr>
              <th style={{ width: 120 }}>Item Charge Code</th>
              <th style={{ width: 180 }}>Item Charge Name</th>
              <th style={{ width: 80 }}>Currency</th>
              <th style={{ width: 80 }}>20'</th>
              <th style={{ width: 80 }}>40'</th>
              <th style={{ width: 80 }}>45'</th>
              <th style={{ width: 80 }}>LCL</th>
              {showContainerType && <th style={{ width: 120 }}>Container Type</th>}
              {showUnit && <th style={{ width: 120 }}>Unit</th>}
              <th style={{ width: 180 }}>Remarks</th>
              <th style={{ width: 50 }}></th>
            </tr>
          </thead>
          <tbody>
            {(data.rows || []).map((row, i) => (
              <tr key={i}>
                <td><input value={row.code} onChange={e => updateCell(i, "code", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                <td><input value={row.name} onChange={e => updateCell(i, "name", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                <td><input value={row.currency} onChange={e => updateCell(i, "currency", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                <td><input type="number" value={row.rates["20"]} onChange={e => updateRates(i, "20", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600 text-right" /></td>
                <td><input type="number" value={row.rates["40"]} onChange={e => updateRates(i, "40", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600 text-right" /></td>
                <td><input type="number" value={row.rates["45"]} onChange={e => updateRates(i, "45", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600 text-right" /></td>
                <td><input type="number" value={row.rates["LCL"]} onChange={e => updateRates(i, "LCL", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600 text-right" /></td>
                {showContainerType && <td><input value={row.containerType} onChange={e => updateCell(i, "containerType", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>}
                {showUnit && <td><input value={row.unit} onChange={e => updateCell(i, "unit", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>}
                <td><input value={row.remarks} onChange={e => updateCell(i, "remarks", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                <td><button type="button" onClick={() => removeRow(i)} disabled={data.rows.length === 1} className="px-2 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200 disabled:opacity-50">🗑</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

// --- Section: Transport Charge Table ---
function TransportChargeTable({ data, setData }) {
  // Data shape: { rows: [...], notes: string }
  const emptyRow = {
    code: "",
    name: "",
    originCity: "",
    pickupAddress: "",
    destinationCity: "",
    deliveryAddress: "",
    currency: "THB",
    wheels4: "",
    wheels6: "",
    wheels10: "",
    trailer20: "",
    trailer40: "",
    containerType: "",
    unit: "",
    remarks: ""
  };
  function addRow() {
    setData(d => ({ ...d, rows: [...(d.rows || []), { ...emptyRow }] }));
  }
  function removeRow(idx) {
    setData(d => ({ ...d, rows: d.rows.length > 1 ? d.rows.filter((_, i) => i !== idx) : d.rows }));
  }
  function updateCell(idx, field, value) {
    setData(d => ({ ...d, rows: d.rows.map((row, i) => i === idx ? { ...row, [field]: value } : row) }));
  }
  return (
    <section className="mb-6">
      <div className="flex justify-between items-center mb-2">
        <h3 className="font-semibold text-lg mb-0">Transport Charge</h3>
        <button type="button" onClick={addRow} className="px-3 py-1 bg-[#1a237e] text-white rounded hover:bg-wice-accent">+ Add Row</button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border border-gray-300 text-sm" style={{ tableLayout: "fixed", borderCollapse: "collapse", minWidth: 1600 }}>
          <thead className="bg-blue-100 sticky top-0 z-10">
            <tr>
              <th rowSpan={2} style={{ width: 120 }}>Item Charge Code</th>
              <th rowSpan={2} style={{ width: 180 }}>Item Charge Name</th>
              <th colSpan={2} style={{ width: 300 }}>Origin</th>
              <th colSpan={2} style={{ width: 300 }}>Destination</th>
              <th rowSpan={2} style={{ width: 80 }}>Currency</th>
              <th rowSpan={2} style={{ width: 80 }}>4 Wheels</th>
              <th rowSpan={2} style={{ width: 80 }}>6 Wheels</th>
              <th rowSpan={2} style={{ width: 80 }}>10 Wheels</th>
              <th colSpan={2} style={{ width: 200 }}>Trailer</th>
              <th rowSpan={2} style={{ width: 120 }}>Container Type</th>
              <th rowSpan={2} style={{ width: 120 }}>Unit</th>
              <th rowSpan={2} style={{ width: 180 }}>Remarks</th>
              <th rowSpan={2} style={{ width: 50 }}></th>
            </tr>
            <tr>
              <th style={{ width: 150 }}>Origin City (Pick up)</th>
              <th style={{ width: 150 }}>Place of receive (Address)</th>
              <th style={{ width: 150 }}>Destination City (Delivery)</th>
              <th style={{ width: 150 }}>Place of Delivery (Address)</th>
              <th style={{ width: 100 }}>20'</th>
              <th style={{ width: 100 }}>40'</th>
            </tr>
          </thead>
          <tbody>
            {(data.rows || []).map((row, i) => (
              <tr key={i}>
                <td><input value={row.code} onChange={e => updateCell(i, "code", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                <td><input value={row.name} onChange={e => updateCell(i, "name", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                <td><input value={row.originCity} onChange={e => updateCell(i, "originCity", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                <td><input value={row.pickupAddress} onChange={e => updateCell(i, "pickupAddress", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                <td><input value={row.destinationCity} onChange={e => updateCell(i, "destinationCity", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                <td><input value={row.deliveryAddress} onChange={e => updateCell(i, "deliveryAddress", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                <td><input value={row.currency} onChange={e => updateCell(i, "currency", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                <td><input value={row.wheels4} onChange={e => updateCell(i, "wheels4", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                <td><input value={row.wheels6} onChange={e => updateCell(i, "wheels6", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                <td><input value={row.wheels10} onChange={e => updateCell(i, "wheels10", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                <td><input value={row.trailer20} onChange={e => updateCell(i, "trailer20", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                <td><input value={row.trailer40} onChange={e => updateCell(i, "trailer40", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                <td><input value={row.containerType} onChange={e => updateCell(i, "containerType", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                <td><input value={row.unit} onChange={e => updateCell(i, "unit", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                <td><input value={row.remarks} onChange={e => updateCell(i, "remarks", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
                <td><button type="button" onClick={() => removeRow(i)} disabled={data.rows.length === 1} className="px-2 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200 disabled:opacity-50">🗑</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="w-full text-left mb-6 mt-2">
        <div className="font-bold mb-1">If Any:</div>
        <div>- Chassis Detention</div>
        <div className="">
          *** Exclude any customs inspection, inspection for lift on/off and any additional charges if incurred which will be advised case by case or as per official receipt***
        </div>
      </div>
    </section>
  );
}

// --- Section: Footer ---
import QuotationFooterTriangle from "../components/QuotationFooterTriangle.jsx";

export default function SeaTriangleQuotationPage() {
  // --- State ---
  const [triangleHeader, setTriangleHeader] = React.useState({});
  const [triangleOceanFreight, setTriangleOceanFreight] = React.useState({ rows: [{
    originPortCode: "",
    originPortName: "",
    destinationPortCode: "",
    destinationPortName: "",
    via: "",
    finalDestination: "",
    currency: "USD",
    rates: { "20": "", "40": "", "45": "", "LCL": "" },
    containerType: "",
    shippingLine: "",
    transitTime: "",
    freetimeDEM: "",
    freetimeDET: "",
    effectiveRate: "",
    validityRate: "",
    inquiryNo: "",
    remarks: ""
  }], remarks: "" });
  const [triangleLocalCharge, setTriangleLocalCharge] = React.useState({ rows: [{ code: "", name: "", currency: "THB", rates: { "20": "", "40": "", "45": "", "LCL": "" }, containerType: "", unit: "", remarks: "" }], remarks: "" });
  const [triangleCustomsClearance, setTriangleCustomsClearance] = React.useState({ rows: [{ code: "", name: "", currency: "THB", rates: { "20": "", "40": "", "45": "", "LCL": "" }, containerType: "", unit: "", remarks: "" }] });
  const [triangleTransportCharge, setTriangleTransportCharge] = React.useState({ rows: [{ code: "", name: "", originCity: "", pickupAddress: "", destinationCity: "", deliveryAddress: "", currency: "THB", wheels4: "", wheels6: "", wheels10: "", trailer20: "", trailer40: "", containerType: "", unit: "", remarks: "" }], notes: "" });
  const [triangleOthersCharge, setTriangleOthersCharge] = React.useState({ rows: [{ code: "", name: "", currency: "THB", rates: { "20": "", "40": "", "45": "", "LCL": "" }, containerType: "", unit: "", remarks: "" }] });
  const [footer, setFooter] = React.useState({
    creditTermDays: 30,
    signatureProposed: { name: '', company: '', phoneNo: '', officeNo: '', ext: '' },
    signatureApproved: { name: '', company: '', phoneNo: '', officeNo: '', ext: '' }
  });
  const [success, setSuccess] = React.useState("");
  const [fail, setFail] = React.useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setSuccess("");
    setFail("");
    // Compose payload for backend
    const payload = {
      triangleHeader,
      triangleOceanFreight,
      triangleLocalCharge,
      triangleCustomsClearance,
      triangleTransportCharge,
      triangleOthersCharge,
      creditTermDays: Number(footer.creditTermDays),
      signatureProposed: footer.signatureProposed,
      signatureApproved: footer.signatureApproved
    };
    try {
      const { getToken } = await import("../auth");
      const token = getToken();
      const res = await fetch("http://localhost:4000/api/sea-triangle-quotations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to create SEA triangle quotation");
      }
      setSuccess("SEA triangle quotation created successfully!");
    } catch (err) {
      setFail(err.message);
    }
  }

  return (
    <div
      style={{
        background: WICE_COLORS.background,
        minHeight: "100vh",
        fontFamily: FONT_FAMILY,
        padding: "32px 0",
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          background: "#fff",
          borderRadius: 18,
          boxShadow: "0 4px 24px 0 rgba(0,0,0,0.07)",
          padding: 40,
          border: `1px solid ${WICE_COLORS.border}`,
        }}
      >
        <h1
          style={{
            color: WICE_COLORS.primary,
            fontWeight: 700,
            fontSize: 30,
            marginBottom: 32,
            letterSpacing: 0.5,
            textAlign: "center",
            fontFamily: FONT_FAMILY,
          }}
        >
          Sea Triangle Quotation Form
        </h1>
        <form className="max-w-full p-4 relative" onSubmit={handleSubmit}>
          <div className="flex flex-row gap-4">
            <div className="flex-1">
              <QuotationHeaderTriangle header={triangleHeader} setHeader={setTriangleHeader} />
            </div>
          </div>
          <div
            className="w-full text-center font-semibold text-lg mb-2"
            style={{ color: WICE_COLORS.secondary, fontFamily: FONT_FAMILY }}
          >
            Import Sea Freight's Quotation
          </div>
          <div
            className="w-full text-left text-base mb-3 mt-4"
            style={{ color: WICE_COLORS.text, fontFamily: FONT_FAMILY }}
          >
            Firstly, we really appreciate you so much for your inquiry. We would like to offer you our import rate as per the following details:
          </div>
          <OceanFreightTriangleTable data={triangleOceanFreight} setData={setTriangleOceanFreight} />
          <ChargeTableTriangle title="Local Charge" data={triangleLocalCharge} setData={setTriangleLocalCharge} showContainerType={true} showUnit={true} remarksDefault={"***Subject to VAT 7%***"} />
          <ChargeTableTriangle title="Customs Clearance Charge" data={triangleCustomsClearance} setData={setTriangleCustomsClearance} showContainerType={true} showUnit={true} />
          <TransportChargeTable data={triangleTransportCharge} setData={setTriangleTransportCharge} />
          <ChargeTableTriangle title="Others Charge" data={triangleOthersCharge} setData={setTriangleOthersCharge} showContainerType={true} showUnit={true} />
          <QuotationFooterTriangle
            footer={footer}
            setFooter={setFooter}
          />
          {success && <div className="mt-4 text-green-600 font-semibold text-center">{success}</div>}
          {fail && <div className="mt-4 text-red-600 font-semibold text-center">{fail}</div>}
          <button
            type="submit"
            style={{
              width: "100%",
              padding: "16px 0",
              marginTop: 32,
              borderRadius: 10,
              fontWeight: 700,
              letterSpacing: 0.5,
              fontSize: 20,
              color: "#fff",
              background: `linear-gradient(90deg, ${WICE_COLORS.primary} 0%, ${WICE_COLORS.secondary} 100%)`,
              boxShadow: "0 2px 8px 0 rgba(0,91,172,0.08)",
              border: "none",
              cursor: "pointer",
              fontFamily: FONT_FAMILY,
              transition: "background 0.2s, box-shadow 0.2s",
            }}
          >
            Create Quotation
          </button>
        </form>
      </div>
      <style>{`
        .max-w-full input,
        .max-w-full select,
        .max-w-full textarea {
          font-family: ${FONT_FAMILY};
          border: 1px solid ${WICE_COLORS.border};
          border-radius: 7px;
          font-size: 1rem;
          background: #f9fbfd;
          color: ${WICE_COLORS.text};
          margin-bottom: 2px;
          transition: border 0.2s;
        }
        .max-w-full input:focus,
        .max-w-full select:focus,
        .max-w-full textarea:focus {
          border-color: ${WICE_COLORS.primary};
          outline: none;
        }
        .max-w-full label {
          color: ${WICE_COLORS.text};
          font-weight: 500;
          font-size: 1rem;
          font-family: ${FONT_FAMILY};
        }
        .max-w-full .font-semibold {
          color: ${WICE_COLORS.primary};
        }
        .max-w-full .text-red-500,
        .max-w-full .text-red-600 {
          color: ${WICE_COLORS.error} !important;
        }
        .max-w-full .bg-blue-50 {
          background: ${WICE_COLORS.background} !important;
        }
        .max-w-full .border-blue-200 {
          border-color: ${WICE_COLORS.border} !important;
        }
        .max-w-full .bg-blue-100 {
          background: #eaf3fb !important;
        }
      `}</style>
    </div>
  );
}
