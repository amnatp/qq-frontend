import React from "react";

const containerTypes = ["20", "40", "45", "LCL"];
const unitOptions = ["Per Container", "Per Set", "Per Shipment", "Per CBM"];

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
  return containerTypes.map((type) => (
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

function LocalChargeRow({ row, onChange, onRemove, canRemove }) {
  return (
    <tr>
      <td><input value={row.code} onChange={e => onChange("code", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <td><input value={row.name} onChange={e => onChange("name", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <td><input value={row.currency} onChange={e => onChange("currency", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <RatesCells rates={row.rates} onChange={(type, value) => onChange("rates", { ...row.rates, [type]: value })} />
      <td><input value={row.containerType} onChange={e => onChange("containerType", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <td>
        <select value={row.unit} onChange={e => onChange("unit", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600">
          <option value=""></option>
          {unitOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
      </td>
      <td><input value={row.remarks} onChange={e => onChange("remarks", e.target.value)} className="w-full px-2 py-1 border border-blue-400 focus:border-blue-600" /></td>
      <td>
        <button type="button" onClick={onRemove} disabled={!canRemove} className="px-2 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200 disabled:opacity-50">🗑</button>
      </td>
    </tr>
  );
}

export default function LocalChargeTable({ rows, setRows }) {
  function updateRow(idx, field, value) {
    setRows(rows.map((row, i) => i === idx ? { ...row, [field]: value } : row));
  }
  function addRow() {
    setRows([...rows, {
      code: "", name: "", currency: "", rates: { "20": "", "40": "", "45": "", "LCL": "" }, containerType: "", unit: "", remarks: ""
    }]);
  }
  function removeRow(idx) {
    if (rows.length > 1) setRows(rows.filter((_, i) => i !== idx));
  }
  return (
    <div className="overflow-x-auto">
      <div className="flex justify-between items-center mb-2">
        <h3 className="font-semibold text-lg">Local Charge</h3>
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
            <LocalChargeRow
              key={i}
              row={row}
              canRemove={rows.length > 1}
              onChange={(field, value) => updateRow(i, field, value)}
              onRemove={() => removeRow(i)}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

// CSS (add to your global CSS or Tailwind config):
// .input { border: 1px solid #e5e7eb; border-radius: 4px; padding: 2px 8px; }
// th, td { border: 1px solid #e5e7eb; }
