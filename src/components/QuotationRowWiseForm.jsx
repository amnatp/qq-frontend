import React, { useState } from "react";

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
import { getToken } from "../auth";
import QuotationHeader from "./QuotationHeader";
import LocalChargeTable from "./LocalChargeTable";

// Transport Charge Table Row
const emptyTransportRow = {
  code: "",
  name: "",
  originCity: "",
  pickupAddress: "",
  destinationCity: "",
  deliveryAddress: "",
  currency: "",
  wheels4: "",
  wheels6: "",
  wheels10: "",
  trailer20: "",
  trailer40: "",
  containerType: "",
  unit: "",
  remarks: "",
  internalOnly: false
};

function TransportChargeTable({ rows, setRows }) {
  function updateRow(idx, field, value) {
    setRows(rows.map((row, i) => i === idx ? { ...row, [field]: value } : row));
  }
  function addRow() {
    setRows([...rows, { ...emptyTransportRow }]);
  }
  function removeRow(idx) {
    if (rows.length > 1) setRows(rows.filter((_, i) => i !== idx));
  }
  return (
    <div className="overflow-x-auto mb-8">
      <div className="flex justify-between items-center mb-2">
        <h3 className="font-semibold text-lg">Transport Charge</h3>
        <button type="button" onClick={addRow} className="px-3 py-1 bg-[#1a237e] text-white rounded hover:bg-wice-accent">+ Add Row</button>
      </div>
      <table className="w-full border border-gray-300 text-sm" style={{ tableLayout: "fixed", borderCollapse: "collapse", minWidth: 1400 }}>
        <thead className="bg-blue-100 sticky top-0 z-10">
          <tr>
            <th style={{ width: 120 }}>Item Charge Code</th>
            <th style={{ width: 180 }}>Item Charge Name</th>
            <th style={{ width: 120 }}>Origin City</th>
            <th style={{ width: 180 }}>Place of Receive</th>
            <th style={{ width: 120 }}>Destination City</th>
            <th style={{ width: 180 }}>Place of Delivery</th>
            <th style={{ width: 80 }}>Currency</th>
            <th style={{ width: 80 }}>4 Wheels</th>
            <th style={{ width: 80 }}>6 Wheels</th>
            <th style={{ width: 80 }}>10 Wheels</th>
            <th style={{ width: 100 }}>Trailer 20'</th>
            <th style={{ width: 100 }}>Trailer 40'</th>
            <th style={{ width: 100 }}>Container Type</th>
            <th style={{ width: 120 }}>Unit</th>
            <th style={{ width: 180 }}>Remarks</th>
            <th style={{ width: 50 }}></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              <td><input value={row.code} onChange={e => updateRow(i, "code", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
              <td><input value={row.name} onChange={e => updateRow(i, "name", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
              <td><input value={row.originCity} onChange={e => updateRow(i, "originCity", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
              <td><input value={row.pickupAddress} onChange={e => updateRow(i, "pickupAddress", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
              <td><input value={row.destinationCity} onChange={e => updateRow(i, "destinationCity", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
              <td><input value={row.deliveryAddress} onChange={e => updateRow(i, "deliveryAddress", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
              <td><input value={row.currency} onChange={e => updateRow(i, "currency", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
              <td><input value={row.wheels4} onChange={e => updateRow(i, "wheels4", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
              <td><input value={row.wheels6} onChange={e => updateRow(i, "wheels6", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
              <td><input value={row.wheels10} onChange={e => updateRow(i, "wheels10", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
              <td><input value={row.trailer20} onChange={e => updateRow(i, "trailer20", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
              <td><input value={row.trailer40} onChange={e => updateRow(i, "trailer40", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
              <td><input value={row.containerType} onChange={e => updateRow(i, "containerType", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
              <td><input value={row.unit} onChange={e => updateRow(i, "unit", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
              <td><input value={row.remarks} onChange={e => updateRow(i, "remarks", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
              <td>
                <button type="button" onClick={() => removeRow(i)} disabled={rows.length === 1} className="px-2 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200 disabled:opacity-50">🗑</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {/* If Any notes block */}
      <div className="mt-2 text-xs text-gray-700 bg-yellow-50 border-l-4 border-yellow-400 p-2">
        <strong>If Any:</strong> Chassis Detention<br />
        <span>*** Exclude any customs inspection, inspection for lift on/off and any additional charges ...***</span>
      </div>
    </div>
  );
}

const emptyOceanRow = {
  originPortCode: "", originPortName: "", destinationPortCode: "", destinationPortName: "",
  via: "", finalDestination: "", currency: "", rates: { "20": "", "40": "", "45": "", "LCL": "" }, containerType: "",
  shippingLine: "", transitTime: "", freetimeDEM: "", freetimeDET: "", effectiveRateDate: "", validityRateDate: "", inquiryNo: "",
  internalOnly: false
};
const emptyChargeRow = {
  code: "", name: "", currency: "", rates: { "20": "", "40": "", "45": "", "LCL": "" }, containerType: "", unit: "", remarks: "", internalOnly: false
};

function RatesCells({ rates, onChange }) {
  return ["20", "40", "45", "LCL"].map((type) => (
    <td key={type} style={{ width: 80, padding: 0 }}>
      <input
        type="number"
        min="0"
        value={rates[type] ?? ""}
        onChange={e => onChange(type, e.target.value)}
        className="w-full px-2 py-1 text-right border border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-wice-accent"
        style={{ textAlign: "right" }}
      />
    </td>
  ));
}

function OceanFreightRow({ row, onChange, onRemove, canRemove }) {
  return (
    <tr>
      <td><input value={row.originPortCode} onChange={e => onChange("originPortCode", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <td><input value={row.originPortName} onChange={e => onChange("originPortName", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <td><input value={row.destinationPortCode} onChange={e => onChange("destinationPortCode", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <td><input value={row.destinationPortName} onChange={e => onChange("destinationPortName", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <td><input value={row.via} onChange={e => onChange("via", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <td><input value={row.finalDestination} onChange={e => onChange("finalDestination", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <td><input value={row.currency} onChange={e => onChange("currency", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <RatesCells rates={row.rates} onChange={(type, value) => onChange("rates", { ...row.rates, [type]: value })} />
      <td><input value={row.containerType} onChange={e => onChange("containerType", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <td><input value={row.shippingLine} onChange={e => onChange("shippingLine", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <td><input value={row.transitTime} onChange={e => onChange("transitTime", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <td><input value={row.freetimeDEM || ""} onChange={e => onChange("freetimeDEM", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <td><input value={row.freetimeDET || ""} onChange={e => onChange("freetimeDET", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <td><input type="date" value={row.effectiveRateDate ?? ""} onChange={e => onChange("effectiveRateDate", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <td><input type="date" value={row.validityRateDate ?? ""} onChange={e => onChange("validityRateDate", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <td><input value={row.inquiryNo} onChange={e => onChange("inquiryNo", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <td>
        <button type="button" onClick={onRemove} disabled={!canRemove} className="px-2 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200 disabled:opacity-50">🗑</button>
      </td>
    </tr>
  );
}

function ChargeTable({ title, rows, setRows }) {
  function updateRow(idx, field, value) {
    setRows(rows.map((row, i) => i === idx ? { ...row, [field]: value } : row));
  }
  function addRow() {
    setRows([...rows, { ...emptyChargeRow }]);
  }
  function removeRow(idx) {
    if (rows.length > 1) setRows(rows.filter((_, i) => i !== idx));
  }
  return (
    <div className="overflow-x-auto mb-8">
      <div className="flex justify-between items-center mb-2">
        <h3 className="font-semibold text-lg">{title}</h3>
        <button type="button" onClick={addRow} className="px-3 py-1 bg-[#1a237e] text-white rounded hover:bg-wice-accent">+ Add Row</button>
      </div>
      <table className="w-full border border-gray-300 text-sm" style={{ tableLayout: "fixed", borderCollapse: "collapse", minWidth: 900 }}>
        <thead className="bg-blue-100 sticky top-0 z-10">
          <tr>
            <th style={{ width: 120 }}>Item Charge Code</th>
            <th style={{ width: 180 }}>Item Charge Name</th>
            <th style={{ width: 80 }}>Currency</th>
            <th style={{ width: 80 }}>20'</th>
            <th style={{ width: 80 }}>40'</th>
            <th style={{ width: 80 }}>45'</th>
            <th style={{ width: 80 }}>LCL</th>
            <th style={{ width: 100 }}>Container Type</th>
            <th style={{ width: 120 }}>Unit</th>
            <th style={{ width: 180 }}>Remarks</th>
            <th style={{ width: 50 }}></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              <td><input value={row.code} onChange={e => updateRow(i, "code", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
              <td><input value={row.name} onChange={e => updateRow(i, "name", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
              <td><input value={row.currency} onChange={e => updateRow(i, "currency", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
              <RatesCells rates={row.rates} onChange={(type, value) => updateRow(i, "rates", { ...row.rates, [type]: value })} />
              <td><input value={row.containerType} onChange={e => updateRow(i, "containerType", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
              <td>
                <select value={row.unit} onChange={e => updateRow(i, "unit", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600">
                  <option value=""></option>
                  <option value="Per Container">Per Container</option>
                  <option value="Per Set">Per Set</option>
                  <option value="Per Shipment">Per Shipment</option>
                  <option value="Per CBM">Per CBM</option>
                </select>
              </td>
              <td><input value={row.remarks} onChange={e => updateRow(i, "remarks", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
              <td>
                <button type="button" onClick={() => removeRow(i)} disabled={rows.length === 1} className="px-2 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200 disabled:opacity-50">🗑</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function QuotationRowWiseForm() {
    function updateOceanRow(idx, field, value) {
      setOceanRows(rows => rows.map((row, i) => i === idx ? { ...row, [field]: value } : row));
    }
    function removeOceanRow(idx) {
      setOceanRows(rows => rows.length > 1 ? rows.filter((_, i) => i !== idx) : rows);
    }
  const [header, setHeader] = useState({
    incoterm: '',
    verticalCustomer: '',
    verticalConsigned: '',
    verticalActual: '',
    internalOnly: false
  });
  const [oceanRows, setOceanRows] = useState([{ ...emptyOceanRow }]);
  const [localRows, setLocalRows] = useState([{ ...emptyChargeRow }]);
  const [customsRows, setCustomsRows] = useState([{ ...emptyChargeRow }]);
  const [transportRows, setTransportRows] = useState([{ ...emptyTransportRow }]);
  const [otherRows, setOtherRows] = useState([{ ...emptyChargeRow }]);
  const [oceanFreightRemarks, setOceanFreightRemarks] = useState('***Any cancellation/ amend/ no show is subject to additional charges once booking is made***');
  const [localChargeRemarks, setLocalChargeRemarks] = useState('***Subject to VAT 7%***');
  const [transportNotes, setTransportNotes] = useState('If Any: Chassis Detention\n***Exclude any customs inspection, inspection for lift on/off and any additional charges if incurred***');
  const [creditTermDays, setCreditTermDays] = useState('');
  const [footerRemark, setFooterRemark] = useState('Hope the above offer is of interest to you and should you have any inquiry, please feel free to contact us. Look forward to serving you soon.');
  const [signatureProposed, setSignatureProposed] = useState({ name: '', company: '', phoneNo: '', officeNo: '', ext: '' });
  const [signatureApproved, setSignatureApproved] = useState({ name: '', company: '', phoneNo: '', officeNo: '', ext: '' });

  function addOceanRow() {
    setOceanRows([...oceanRows, { ...emptyOceanRow }]);
  }
  const [success, setSuccess] = useState("");
  const [fail, setFail] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setSuccess("");
    setFail("");
    // Compose payload to match backend expectations
    // Ensure required fields are present and valid
    const validServiceTypes = ['FCL', 'LCL', 'HA'];
    let serviceType = header.serviceType || header.shipmentType || 'FCL';
    if (!validServiceTypes.includes(serviceType)) serviceType = 'FCL';
    const payload = {
      ...header,
      serviceType,
      quotationNo: header.quotationNo || '',
      customerName: header.customerName || '',
      oceanFreight: { rows: oceanRows, remarks: oceanFreightRemarks },
      localCharge: { rows: localRows, remarks: localChargeRemarks },
      customsClearance: { rows: customsRows },
      transportCharge: { rows: transportRows, notes: transportNotes },
      othersCharge: { rows: otherRows },
      creditTermDays,
      footerRemark,
      signatureProposed,
      signatureApproved
    };
    try {
      const token = getToken();
      const res = await fetch("http://localhost:4000/api/quotations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        credentials: "include",
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        let msg = "Failed to save";
        try { const data = await res.json(); msg = data.error || data.errors?.join(", ") || msg; } catch {}
        throw new Error(msg);
      }
      await res.json();
      setSuccess("Quotation created successfully!");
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
          Sea Export Quotation Form
        </h1>
        <form className="max-w-full p-4" onSubmit={handleSubmit}>
          {/* <h2 className="text-2xl font-bold mb-4 text-wice-primary">Export Sea Freight Quotation (Row-wise)</h2> */}
          <QuotationHeader header={header} setHeader={setHeader} />
      {/* Ocean Freight Table */}
      <div className="overflow-x-auto mb-8">
        <div className="flex justify-between items-center mb-2">
          <h3 className="font-semibold text-lg">Ocean Freight Charge</h3>
          <button type="button" onClick={addOceanRow} className="px-3 py-1 bg-[#1a237e] text-white rounded hover:bg-wice-accent">+ Add Row</button>
        </div>
        <table className="w-full border border-gray-300 text-sm" style={{ tableLayout: "fixed", borderCollapse: "collapse", minWidth: 1800 }}>
          <thead className="bg-blue-100 sticky top-0 z-10">
            <tr>
              <th style={{ width: 100 }}>Origin Port Code</th>
              <th style={{ width: 120 }}>Origin Port Name</th>
              <th style={{ width: 100 }}>Destination Port Code</th>
              <th style={{ width: 120 }}>Destination Port Name</th>
              <th style={{ width: 80 }}>Via</th>
              <th style={{ width: 120 }}>Final Destination</th>
              <th style={{ width: 80 }}>Currency</th>
              <th style={{ width: 80 }}>20'</th>
              <th style={{ width: 80 }}>40'</th>
              <th style={{ width: 80 }}>45'</th>
              <th style={{ width: 80 }}>LCL</th>
              <th style={{ width: 100 }}>Container Type</th>
              <th style={{ width: 120 }}>Shipping Line</th>
              <th style={{ width: 100 }}>Transit Time</th>
              <th style={{ width: 60 }}>DEM</th>
              <th style={{ width: 60 }}>DET</th>
              <th style={{ width: 120 }}>Effective Rate</th>
              <th style={{ width: 120 }}>Validity Rate</th>
              <th style={{ width: 100 }}>Inquiry No.</th>
              <th style={{ width: 50 }}></th>
            </tr>
          </thead>
          <tbody>
            {oceanRows.map((row, i) => (
              <OceanFreightRow
                key={i}
                row={row}
                canRemove={oceanRows.length > 1}
                onChange={(field, value) => updateOceanRow(i, field, value)}
                onRemove={() => removeOceanRow(i)}
              />
            ))}
          </tbody>
        </table>
        <div className="mt-2 text-xs text-gray-700 bg-yellow-50 border-l-4 border-yellow-400 p-2">
          <input value={oceanFreightRemarks} onChange={e => setOceanFreightRemarks(e.target.value)} className="w-full px-2 py-1 border border-yellow-400 bg-yellow-50" />
        </div>
      </div>
      {/* Local Charge Table */}
      <div className="mb-8">
        <LocalChargeTable rows={localRows} setRows={setLocalRows} />
        <div className="mt-2 text-xs text-gray-700 bg-yellow-50 border-l-4 border-yellow-400 p-2">
          <input value={localChargeRemarks} onChange={e => setLocalChargeRemarks(e.target.value)} className="w-full px-2 py-1 border border-yellow-400 bg-yellow-50" />
        </div>
      </div>
      {/* Customs Clearance Charge Table */}
      <ChargeTable title="Customs Clearance Charge" rows={customsRows} setRows={setCustomsRows} />
      {/* Transport Charge Table */}
      <TransportChargeTable rows={transportRows} setRows={setTransportRows} />
      <div className="mt-2 text-xs text-gray-700 bg-yellow-50 border-l-4 border-yellow-400 p-2">
        <input value={transportNotes} onChange={e => setTransportNotes(e.target.value)} className="w-full px-2 py-1 border border-yellow-400 bg-yellow-50" />
      </div>
      {/* Others Charge Table */}
      <ChargeTable title="Others Charge" rows={otherRows} setRows={setOtherRows} />
      {/* Credit Term and Footer Remark */}
      <div className="mb-4">
        <label className="font-semibold">Credit Term (Days):</label>
        <input type="number" min="0" value={creditTermDays} onChange={e => setCreditTermDays(e.target.value)} className="w-32 px-2 py-1 border border-blue-400 rounded ml-2" />
      </div>
      <div className="mb-4">
        <label className="font-semibold">Footer Remark:</label>
        <textarea value={footerRemark} onChange={e => setFooterRemark(e.target.value)} className="w-full px-2 py-1 border border-blue-400 rounded" rows={2} />
      </div>
      {/* Signature Blocks */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-4">
        <div>
          <h4 className="font-semibold mb-2">Proposed by</h4>
          <input placeholder="Name" value={signatureProposed.name} onChange={e => setSignatureProposed(s => ({ ...s, name: e.target.value }))} className="w-full px-2 py-1 border border-blue-400 rounded mb-1" />
          <input placeholder="Company" value={signatureProposed.company} onChange={e => setSignatureProposed(s => ({ ...s, company: e.target.value }))} className="w-full px-2 py-1 border border-blue-400 rounded mb-1" />
          <input placeholder="Phone No." value={signatureProposed.phoneNo} onChange={e => setSignatureProposed(s => ({ ...s, phoneNo: e.target.value }))} className="w-full px-2 py-1 border border-blue-400 rounded mb-1" />
          <input placeholder="Office No." value={signatureProposed.officeNo} onChange={e => setSignatureProposed(s => ({ ...s, officeNo: e.target.value }))} className="w-full px-2 py-1 border border-blue-400 rounded mb-1" />
          <input placeholder="Ext." value={signatureProposed.ext} onChange={e => setSignatureProposed(s => ({ ...s, ext: e.target.value }))} className="w-full px-2 py-1 border border-blue-400 rounded" />
        </div>
        <div>
          <h4 className="font-semibold mb-2">Approved by</h4>
          <input placeholder="Name" value={signatureApproved.name} onChange={e => setSignatureApproved(s => ({ ...s, name: e.target.value }))} className="w-full px-2 py-1 border border-blue-400 rounded mb-1" />
          <input placeholder="Company" value={signatureApproved.company} onChange={e => setSignatureApproved(s => ({ ...s, company: e.target.value }))} className="w-full px-2 py-1 border border-blue-400 rounded mb-1" />
          <input placeholder="Phone No." value={signatureApproved.phoneNo} onChange={e => setSignatureApproved(s => ({ ...s, phoneNo: e.target.value }))} className="w-full px-2 py-1 border border-blue-400 rounded mb-1" />
          <input placeholder="Office No." value={signatureApproved.officeNo} onChange={e => setSignatureApproved(s => ({ ...s, officeNo: e.target.value }))} className="w-full px-2 py-1 border border-blue-400 rounded mb-1" />
          <input placeholder="Ext." value={signatureApproved.ext} onChange={e => setSignatureApproved(s => ({ ...s, ext: e.target.value }))} className="w-full px-2 py-1 border border-blue-400 rounded" />
        </div>
      </div>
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
