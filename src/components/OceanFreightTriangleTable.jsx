import React from "react";

const emptyTriangleRow = {
  originPortCode: "",
  originPortName: "",
  viaPortCode: "",
  viaPortName: "",
  finalPortCode: "",
  finalPortName: "",
  currency: "USD",
  rates: { "20": "", "40": "", "45": "", "LCL": "" },
  remarks: ""
};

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

function RatesCells({ rates, onChange }) {
  return ["20", "40", "45", "LCL"].map((type) => (
    <td key={type} style={{ width: 80, padding: 0 }}>
      <input
        type="number"
        min="0"
        step="any"
        value={rates[type] ?? ""}
        onChange={(e) => {
          const nextValue = normalizePositiveNumberInput(e.target.value);
          onChange(type, nextValue);
        }}
        className="w-full px-2 py-1 text-right border border-blue-400 focus:border-blue-600 focus:ring-2 focus:ring-wice-accent"
        style={{ textAlign: "right" }}
      />
    </td>
  ));
}

function TriangleRow({ row, onChange, onRemove, canRemove }) {
  return (
    <tr>
      <td><input value={row.originPortCode} onChange={e => onChange("originPortCode", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <td><input value={row.originPortName} onChange={e => onChange("originPortName", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <td><input value={row.viaPortCode} onChange={e => onChange("viaPortCode", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <td><input value={row.viaPortName} onChange={e => onChange("viaPortName", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <td><input value={row.finalPortCode} onChange={e => onChange("finalPortCode", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <td><input value={row.finalPortName} onChange={e => onChange("finalPortName", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <td><input value={row.currency} onChange={e => onChange("currency", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <RatesCells rates={row.rates} onChange={(type, value) => onChange("rates", { ...row.rates, [type]: value })} />
      <td><input value={row.remarks} onChange={e => onChange("remarks", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <td><button type="button" onClick={onRemove} disabled={!canRemove} className="px-2 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200 disabled:opacity-50">🗑</button></td>
    </tr>
  );
}

export default function OceanFreightTriangleTable({ rows = [], setRows }) {
  function addRow() {
    setRows(r => [...r, { ...emptyTriangleRow }]);
  }
  function removeRow(idx) {
    setRows(r => r.length > 1 ? r.filter((_, i) => i !== idx) : r);
  }
  function updateCell(idx, field, value) {
    setRows(r => r.map((row, i) => i === idx ? { ...row, [field]: value } : row));
  }
  return (
    <section className="mb-6">
      <h3 className="font-semibold text-lg mb-2">Ocean Freight (Triangle Route)</h3>
      <div className="overflow-x-auto">
        <table className="w-full border border-gray-300 text-sm" style={{ tableLayout: "fixed", borderCollapse: "collapse", minWidth: 1200 }}>
          <thead className="bg-blue-100 sticky top-0 z-10">
            <tr>
              <th style={{ width: 100 }}>Origin Port Code</th>
              <th style={{ width: 120 }}>Origin Port Name</th>
              <th style={{ width: 100 }}>Via Port Code</th>
              <th style={{ width: 120 }}>Via Port Name</th>
              <th style={{ width: 100 }}>Final Dest. Port Code</th>
              <th style={{ width: 120 }}>Final Dest. Port Name</th>
              <th style={{ width: 80 }}>Currency</th>
              <th style={{ width: 80 }}>20'</th>
              <th style={{ width: 80 }}>40'</th>
              <th style={{ width: 80 }}>45'</th>
              <th style={{ width: 80 }}>LCL</th>
              <th style={{ width: 120 }}>Remarks</th>
              <th style={{ width: 50 }}></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <TriangleRow
                key={i}
                row={row}
                canRemove={rows.length > 1}
                onChange={(field, value) => updateCell(i, field, value)}
                onRemove={() => removeRow(i)}
              />
            ))}
          </tbody>
        </table>
      </div>
      <button type="button" onClick={addRow} className="mt-2 px-3 py-1 bg-[#1a237e] text-white rounded hover:bg-wice-accent">+ Add Row</button>
    </section>
  );
}
