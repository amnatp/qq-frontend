import React, { useState } from "react";
import { getToken } from "../auth";
import QuotationHeader from "./QuotationHeader";
import LocalChargeTable from "./LocalChargeTable";

const emptyOceanRow = {
  originPortCode: "", originPortName: "", destinationPortCode: "", destinationPortName: "",
  via: "", currency: "", rates: { "20": "", "40": "", "45": "", "LCL": "" }, containerType: "",
  shippingLine: "", transitTime: "", freetime: { dem: "", det: "" }, effectiveRateDate: "", validityRateDate: "", inquiryNo: ""
};
const emptyChargeRow = {
  code: "", name: "", currency: "", rates: { "20": "", "40": "", "45": "", "LCL": "" }, containerType: "", unit: "", remarks: ""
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
      <td><input value={row.currency} onChange={e => onChange("currency", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <RatesCells rates={row.rates} onChange={(type, value) => onChange("rates", { ...row.rates, [type]: value })} />
      <td><input value={row.containerType} onChange={e => onChange("containerType", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <td><input value={row.shippingLine} onChange={e => onChange("shippingLine", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <td><input value={row.transitTime} onChange={e => onChange("transitTime", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <td><input type="number" min="0" value={row.freetime.dem ?? ""} onChange={e => onChange("freetime", { ...row.freetime, dem: e.target.value })} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <td><input type="number" min="0" value={row.freetime.det ?? ""} onChange={e => onChange("freetime", { ...row.freetime, det: e.target.value })} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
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
  const [header, setHeader] = useState({});
  const [oceanRows, setOceanRows] = useState([{ ...emptyOceanRow }]);
  const [localRows, setLocalRows] = useState([{ ...emptyChargeRow }]);
  const [customsRows, setCustomsRows] = useState([{ ...emptyChargeRow }]);
  const [otherRows, setOtherRows] = useState([{ ...emptyChargeRow }]);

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
    const payload = {
      quotationNo: header.quotationNo,
      customerName: header.customerName,
      originPort: oceanRows[0]?.originPortName || "",
      destinationPort: oceanRows[0]?.destinationPortName || "",
      serviceType: header.shipmentType,
      containerTypes: ["20", "40", "45", "LCL"],
      effectiveFrom: header.quotationEffective,
      validityTo: header.quotationValid,
      charges: [
        ...oceanRows,
        ...localRows,
        ...customsRows,
        ...otherRows
      ],
      notes: [],
      internalRemarks: "",
      customerVisibleRemarks: ""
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
    <form className="max-w-full p-4" onSubmit={handleSubmit}>
      {/* <h2 className="text-2xl font-bold mb-4 text-wice-primary">Export Sea Freight Quotation (Row-wise)</h2> */}
      <QuotationHeader header={header} setHeader={setHeader} />
      {/* Ocean Freight Table */}
      <div className="overflow-x-auto mb-8">
        <div className="flex justify-between items-center mb-2">
          <h3 className="font-semibold text-lg">Ocean Freight Charge</h3>
          <button type="button" onClick={addOceanRow} className="px-3 py-1 bg-[#1a237e] text-white rounded hover:bg-wice-accent">+ Add Row</button>
        </div>
        <table className="w-full border border-gray-300 text-sm" style={{ tableLayout: "fixed", borderCollapse: "collapse", minWidth: 1400 }}>
          <thead className="bg-blue-100 sticky top-0 z-10">
            <tr>
              <th style={{ width: 100 }}>Origin Port Code</th>
              <th style={{ width: 120 }}>Origin Port Name</th>
              <th style={{ width: 100 }}>Destination Port Code</th>
              <th style={{ width: 120 }}>Destination Port Name</th>
              <th style={{ width: 80 }}>Via</th>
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
      </div>
      {/* Local Charge Table */}
      <div className="mb-8">
        <LocalChargeTable rows={localRows} setRows={setLocalRows} />
      </div>
      {/* Customs Broker & Transport Charge Table */}
      <ChargeTable title="Customs Broker & Transport Charge" rows={customsRows} setRows={setCustomsRows} />
      {/* Others Charge Table */}
      <ChargeTable title="Others Charge" rows={otherRows} setRows={setOtherRows} />
      {success && <div className="mt-4 text-green-600 font-semibold text-center">{success}</div>}
      {fail && <div className="mt-4 text-red-600 font-semibold text-center">{fail}</div>}
      <button type="submit" className="w-full py-3 mt-6 rounded-xl font-bold tracking-wide text-white bg-gradient-to-r from-[#0d1566] to-[#1a237e] shadow-lg hover:from-[#1a237e] hover:to-[#0d1566] transition-all text-lg">Create Quotation</button>
    </form>
  );
}
