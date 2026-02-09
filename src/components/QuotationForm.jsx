import React, { useState } from "react";

const containerTypes = ["20", "40", "45", "LCL"];

function normalizePositiveNumberInput(value) {
  const strVal = String(value ?? "");
  let normalized = "";
  let seenDot = false;
  for (const ch of strVal) {
    if (ch >= "0" && ch <= "9") {
      normalized += ch;
    } else if (ch === "." && !seenDot) {
      normalized += ch;
      seenDot = true;
    }
  }
  return normalized;
}

function OceanFreightRow({ row, onChange, onRemove, canRemove }) {
  return (
    <tr>
      <td><input value={row.originPortCode} onChange={e => onChange("originPortCode", e.target.value)} className="input" /></td>
      <td><input value={row.originPortName} onChange={e => onChange("originPortName", e.target.value)} className="input" /></td>
      <td><input value={row.destinationPortCode} onChange={e => onChange("destinationPortCode", e.target.value)} className="input" /></td>
      <td><input value={row.destinationPortName} onChange={e => onChange("destinationPortName", e.target.value)} className="input" /></td>
      <td><input value={row.via} onChange={e => onChange("via", e.target.value)} className="input" /></td>
      <td><input value={row.currency} onChange={e => onChange("currency", e.target.value)} className="input" required /></td>
      <td><input type="number" min="0" step="any" value={row.rates["20"] ?? ""} onChange={e => { const nextValue = normalizePositiveNumberInput(e.target.value); onChange("rates", { ...row.rates, "20": nextValue }); }} className="input w-16" /></td>
      <td><input type="number" min="0" step="any" value={row.rates["40"] ?? ""} onChange={e => { const nextValue = normalizePositiveNumberInput(e.target.value); onChange("rates", { ...row.rates, "40": nextValue }); }} className="input w-16" /></td>
      <td><input type="number" min="0" step="any" value={row.rates["45"] ?? ""} onChange={e => { const nextValue = normalizePositiveNumberInput(e.target.value); onChange("rates", { ...row.rates, "45": nextValue }); }} className="input w-16" /></td>
      <td><input type="number" min="0" step="any" value={row.rates["LCL"] ?? ""} onChange={e => { const nextValue = normalizePositiveNumberInput(e.target.value); onChange("rates", { ...row.rates, "LCL": nextValue }); }} className="input w-16" /></td>
      <td><input value={row.containerType} onChange={e => onChange("containerType", e.target.value)} className="input" /></td>
      <td><input value={row.shippingLine} onChange={e => onChange("shippingLine", e.target.value)} className="input" /></td>
      <td><input value={row.transitTime} onChange={e => onChange("transitTime", e.target.value)} className="input" /></td>
      <td><input type="number" min="0" value={row.freetime?.dem ?? ""} onChange={e => onChange("freetime", { ...row.freetime, dem: e.target.value })} className="input w-16" /></td>
      <td><input type="number" min="0" value={row.freetime?.det ?? ""} onChange={e => onChange("freetime", { ...row.freetime, det: e.target.value })} className="input w-16" /></td>
      <td><input type="date" value={row.effectiveRateDate ?? ""} onChange={e => onChange("effectiveRateDate", e.target.value)} className="input" /></td>
      <td><input type="date" value={row.validityRateDate ?? ""} onChange={e => onChange("validityRateDate", e.target.value)} className="input" /></td>
      <td><input value={row.inquiryNo} onChange={e => onChange("inquiryNo", e.target.value)} className="input" /></td>
      <td>
        <button type="button" onClick={onRemove} disabled={!canRemove} className="px-2 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200 disabled:opacity-50">Remove</button>
      </td>
    </tr>
  );
}

function ChargeRow({ row, onChange, onRemove, canRemove }) {
  return (
    <tr>
      <td><input value={row.code} onChange={e => onChange("code", e.target.value)} className="input" /></td>
      <td><input value={row.name} onChange={e => onChange("name", e.target.value)} className="input" /></td>
      <td><input value={row.currency} onChange={e => onChange("currency", e.target.value)} className="input" required /></td>
      <td><input type="number" min="0" step="any" value={row.rates["20"] ?? ""} onChange={e => { const nextValue = normalizePositiveNumberInput(e.target.value); onChange("rates", { ...row.rates, "20": nextValue }); }} className="input w-16" /></td>
      <td><input type="number" min="0" step="any" value={row.rates["40"] ?? ""} onChange={e => { const nextValue = normalizePositiveNumberInput(e.target.value); onChange("rates", { ...row.rates, "40": nextValue }); }} className="input w-16" /></td>
      <td><input type="number" min="0" step="any" value={row.rates["45"] ?? ""} onChange={e => { const nextValue = normalizePositiveNumberInput(e.target.value); onChange("rates", { ...row.rates, "45": nextValue }); }} className="input w-16" /></td>
      <td><input type="number" min="0" step="any" value={row.rates["LCL"] ?? ""} onChange={e => { const nextValue = normalizePositiveNumberInput(e.target.value); onChange("rates", { ...row.rates, "LCL": nextValue }); }} className="input w-16" /></td>
      <td><input value={row.containerType} onChange={e => onChange("containerType", e.target.value)} className="input" /></td>
      <td><input value={row.unit} onChange={e => onChange("unit", e.target.value)} className="input" /></td>
      <td><input value={row.remarks} onChange={e => onChange("remarks", e.target.value)} className="input" /></td>
      <td>
        <button type="button" onClick={onRemove} disabled={!canRemove} className="px-2 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200 disabled:opacity-50">Remove</button>
      </td>
    </tr>
  );
}

const emptyOceanRow = {
  originPortCode: "", originPortName: "", destinationPortCode: "", destinationPortName: "",
  via: "", currency: "", rates: { "20": "", "40": "", "45": "", "LCL": "" }, containerType: "",
  shippingLine: "", transitTime: "", freetime: { dem: "", det: "" }, effectiveRateDate: "", validityRateDate: "", inquiryNo: ""
};
const emptyChargeRow = {
  code: "", name: "", currency: "", rates: { "20": "", "40": "", "45": "", "LCL": "" }, containerType: "", unit: "", remarks: ""
};

export default function QuotationForm() {
  const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';
  const [oceanFreightRows, setOceanFreightRows] = useState([ { ...emptyOceanRow } ]);
  const [localChargeRows, setLocalChargeRows] = useState([ { ...emptyChargeRow } ]);
  const [customsTransportRows, setCustomsTransportRows] = useState([ { ...emptyChargeRow } ]);
  const [otherChargeRows, setOtherChargeRows] = useState([ { ...emptyChargeRow } ]);
  const [remarksOceanFreight, setRemarksOceanFreight] = useState("");
  const [remarksLocalCharge, setRemarksLocalCharge] = useState("");
  const [remarksCustomsTransport, setRemarksCustomsTransport] = useState("");
  const [remarksOtherCharge, setRemarksOtherCharge] = useState("");
  const [success, setSuccess] = useState("");
  const [fail, setFail] = useState("");

  function updateRow(setRows, rows, idx, field, value) {
    setRows(rows.map((row, i) => i === idx ? { ...row, [field]: value } : row));
  }
  function addRow(setRows, emptyRow) { setRows(rows => [ ...rows, { ...emptyRow } ]); }
  function removeRow(setRows, rows, idx) { if (rows.length > 1) setRows(rows.filter((_, i) => i !== idx)); }

  function validate() {
    let errors = [];
    oceanFreightRows.forEach((row, i) => {
      if (!row.currency) errors.push(`Ocean Freight row ${i+1}: currency required`);
      if (!row.originPortCode || !row.originPortName || !row.destinationPortCode || !row.destinationPortName)
        errors.push(`Ocean Freight row ${i+1}: origin/destination codes and names required`);
      if (!row.effectiveRateDate || !row.validityRateDate)
        errors.push(`Ocean Freight row ${i+1}: effective/validity dates required`);
      if (!Object.values(row.rates).some(v => v && Number(v) > 0))
        errors.push(`Ocean Freight row ${i+1}: at least one rate required`);
    });
    [ [localChargeRows, "Local Charge"], [customsTransportRows, "Customs/Transport"], [otherChargeRows, "Other Charge"] ].forEach(([rows, label]) => {
      rows.forEach((row, i) => {
        if (!row.currency) errors.push(`${label} row ${i+1}: currency required`);
        if (!Object.values(row.rates).some(v => v && Number(v) > 0))
          errors.push(`${label} row ${i+1}: at least one rate required`);
      });
    });
    return errors;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSuccess(""); setFail("");
    const errors = validate();
    if (errors.length) { setFail(errors.join(" | ")); return; }
    const payload = {
      oceanFreightRows, localChargeRows, customsTransportRows, otherChargeRows,
      remarksOceanFreight, remarksLocalCharge, remarksCustomsTransport, remarksOtherCharge
    };
    try {
      const res = await fetch(`${API_URL}/api/quotations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setSuccess("Quotation saved!");
        setFail("");
      } else {
        const data = await res.json();
        setFail(data.errors ? data.errors.join(", ") : "Failed to save");
      }
    } catch {
      setFail("Network error");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-full p-4">
      <h2 className="text-2xl font-bold mb-4 text-wice-primary">Export Sea Freight Quotation</h2>
      {success && <div className="mb-2 text-green-600">{success}</div>}
      {fail && <div className="mb-2 text-red-600">{fail}</div>}
      {/* OCEAN FREIGHT CHARGE */}
      <section className="mb-8">
        <h3 className="font-semibold text-lg mb-2">1) Ocean Freight Charge</h3>
        <div className="overflow-x-auto">
          <table className="min-w-[1200px] border text-sm">
            <thead className="bg-blue-100">
              <tr>
                <th>Origin Port Code</th>
                <th>Origin Port Name</th>
                <th>Destination Port Code</th>
                <th>Destination Port Name</th>
                <th>Via</th>
                <th>Currency</th>
                <th>20'</th>
                <th>40'</th>
                <th>45'</th>
                <th>LCL</th>
                <th>Container Type</th>
                <th>Shipping Line</th>
                <th>Transit Time</th>
                <th>DEM</th>
                <th>DET</th>
                <th>Effective Rate</th>
                <th>Validity Rate</th>
                <th>Inquiry No.</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {oceanFreightRows.map((row, i) => (
                <OceanFreightRow
                  key={i}
                  row={row}
                  canRemove={oceanFreightRows.length > 1}
                  onChange={(field, value) => updateRow(setOceanFreightRows, oceanFreightRows, i, field, value)}
                  onRemove={() => removeRow(setOceanFreightRows, oceanFreightRows, i)}
                />
              ))}
            </tbody>
          </table>
        </div>
        <button type="button" onClick={() => addRow(setOceanFreightRows, emptyOceanRow)} className="mt-2 px-4 py-2 rounded bg-wice-primary text-white hover:bg-wice-accent">Add Row</button>
        <div className="mt-2">
          <label className="font-semibold">Remarks:</label>
          <input value={remarksOceanFreight} onChange={e => setRemarksOceanFreight(e.target.value)} className="w-full border rounded px-2 py-1 mt-1" />
        </div>
      </section>
      {/* LOCAL CHARGE */}
      <section className="mb-8">
        <h3 className="font-semibold text-lg mb-2">2) Local Charge</h3>
        <div className="overflow-x-auto">
          <table className="min-w-[900px] border text-sm">
            <thead className="bg-blue-100">
              <tr>
                <th>Item Charge Code</th>
                <th>Item Charge Name</th>
                <th>Currency</th>
                <th>20'</th>
                <th>40'</th>
                <th>45'</th>
                <th>LCL</th>
                <th>Container Type</th>
                <th>Unit</th>
                <th>Remarks</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {localChargeRows.map((row, i) => (
                <ChargeRow
                  key={i}
                  row={row}
                  canRemove={localChargeRows.length > 1}
                  onChange={(field, value) => updateRow(setLocalChargeRows, localChargeRows, i, field, value)}
                  onRemove={() => removeRow(setLocalChargeRows, localChargeRows, i)}
                />
              ))}
            </tbody>
          </table>
        </div>
        <button type="button" onClick={() => addRow(setLocalChargeRows, emptyChargeRow)} className="mt-2 px-4 py-2 rounded bg-wice-primary text-white hover:bg-wice-accent">Add Row</button>
        <div className="mt-2">
          <label className="font-semibold">Remarks:</label>
          <input value={remarksLocalCharge} onChange={e => setRemarksLocalCharge(e.target.value)} className="w-full border rounded px-2 py-1 mt-1" />
        </div>
      </section>
      {/* CUSTOMS BROKER & TRANSPORT CHARGE */}
      <section className="mb-8">
        <h3 className="font-semibold text-lg mb-2">3) Customs Broker & Transport Charge</h3>
        <div className="overflow-x-auto">
          <table className="min-w-[900px] border text-sm">
            <thead className="bg-blue-100">
              <tr>
                <th>Item Charge Code</th>
                <th>Item Charge Name</th>
                <th>Currency</th>
                <th>20'</th>
                <th>40'</th>
                <th>45'</th>
                <th>LCL</th>
                <th>Container Type</th>
                <th>Unit</th>
                <th>Remarks</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {customsTransportRows.map((row, i) => (
                <ChargeRow
                  key={i}
                  row={row}
                  canRemove={customsTransportRows.length > 1}
                  onChange={(field, value) => updateRow(setCustomsTransportRows, customsTransportRows, i, field, value)}
                  onRemove={() => removeRow(setCustomsTransportRows, customsTransportRows, i)}
                />
              ))}
            </tbody>
          </table>
        </div>
        <button type="button" onClick={() => addRow(setCustomsTransportRows, emptyChargeRow)} className="mt-2 px-4 py-2 rounded bg-wice-primary text-white hover:bg-wice-accent">Add Row</button>
        <div className="mt-2">
          <label className="font-semibold">Remarks:</label>
          <input value={remarksCustomsTransport} onChange={e => setRemarksCustomsTransport(e.target.value)} className="w-full border rounded px-2 py-1 mt-1" />
        </div>
      </section>
      {/* OTHERS CHARGE */}
      <section className="mb-8">
        <h3 className="font-semibold text-lg mb-2">4) Others Charge</h3>
        <div className="overflow-x-auto">
          <table className="min-w-[900px] border text-sm">
            <thead className="bg-blue-100">
              <tr>
                <th>Item Charge Code</th>
                <th>Item Charge Name</th>
                <th>Currency</th>
                <th>20'</th>
                <th>40'</th>
                <th>45'</th>
                <th>LCL</th>
                <th>Container Type</th>
                <th>Unit</th>
                <th>Remarks</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {otherChargeRows.map((row, i) => (
                <ChargeRow
                  key={i}
                  row={row}
                  canRemove={otherChargeRows.length > 1}
                  onChange={(field, value) => updateRow(setOtherChargeRows, otherChargeRows, i, field, value)}
                  onRemove={() => removeRow(setOtherChargeRows, otherChargeRows, i)}
                />
              ))}
            </tbody>
          </table>
        </div>
        <button type="button" onClick={() => addRow(setOtherChargeRows, emptyChargeRow)} className="mt-2 px-4 py-2 rounded bg-wice-primary text-white hover:bg-wice-accent">Add Row</button>
        <div className="mt-2">
          <label className="font-semibold">Remarks:</label>
          <input value={remarksOtherCharge} onChange={e => setRemarksOtherCharge(e.target.value)} className="w-full border rounded px-2 py-1 mt-1" />
        </div>
      </section>
      <button type="submit" className="w-full py-3 rounded-xl font-bold tracking-wide text-white bg-gradient-to-r from-[#0d1566] to-[#1a237e] shadow-lg hover:from-[#1a237e] hover:to-[#0d1566] transition-all text-lg">Submit Quotation</button>
    </form>
  );
}
