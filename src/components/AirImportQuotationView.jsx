import React from "react";

function Section({ title, children }) {
  return (
    <div className="mb-8">
      <h3 className="text-lg font-semibold text-slate-900 mb-3">{title}</h3>
      {children}
    </div>
  );
}

function InfoGrid({ items }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 border border-slate-200 rounded-xl p-4">
      {items.map((item) => (
        <div key={item.label}>
          <div className="text-xs uppercase text-slate-500">{item.label}</div>
          <div className="text-sm font-semibold text-slate-900">{item.value || "-"}</div>
        </div>
      ))}
    </div>
  );
}

function DataTable({ columns, rows }) {
  return (
    <div className="overflow-x-auto border border-slate-200 rounded-xl">
      <table className="min-w-full text-sm">
        <thead className="bg-slate-100 text-slate-700">
          <tr>
            {columns.map((col) => (
              <th key={col.key} className="px-3 py-2 text-left font-semibold">
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white">
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-3 py-4 text-center text-slate-500">
                No rows
              </td>
            </tr>
          ) : (
            rows.map((row, idx) => (
              <tr key={idx} className="border-t border-slate-100">
                {columns.map((col) => (
                  <td key={col.key} className="px-3 py-2">
                    {col.render ? col.render(row) : row[col.key] || "-"}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default function AirImportQuotationView({ quotation, onDownload }) {
  if (!quotation) return null;
  const header = quotation.header || {};
  const airFreight = quotation.airFreightCharge || {};
  const local = quotation.localCharge || {};
  const customs = quotation.customsClearance || {};
  const transport = quotation.transportCharge || {};
  const others = quotation.othersCharge || {};
  const remarks = quotation.airFreightCharge?.remarks || {};

  return (
    <div className="max-w-6xl mx-auto bg-white border border-slate-200 rounded-2xl shadow p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="text-xs uppercase text-slate-500">Air Import Quotation</div>
          <h1 className="text-2xl font-bold text-slate-900">{header.quotationNo || "Quotation"}</h1>
        </div>
        {onDownload && (
          <button
            onClick={onDownload}
            className="px-4 py-2 rounded-lg bg-slate-900 text-white font-semibold hover:bg-slate-800"
          >
            Download Excel
          </button>
        )}
      </div>

      <Section title="Quotation Details">
        <InfoGrid
          items={[
            { label: "Time of Issue", value: header.timeOfIssue },
            { label: "Quotation No", value: header.quotationNo },
            { label: "Revision No.", value: header.subQuotationNo },
            { label: "Status", value: header.quotationStatus },
            { label: "Effective", value: header.quotationEffective },
            { label: "Valid", value: header.quotationValid },
            { label: "Shipment Type", value: header.shipmentType },
            { label: "Customer", value: header.customerName },
            { label: "Consigned By", value: header.consignedShipmentBy },
            { label: "Actual Customer", value: header.actualCustomer },
            { label: "Vertical Customer", value: header.verticalCustomer },
            { label: "Vertical Consigned", value: header.verticalConsigned },
            { label: "Vertical Actual", value: header.verticalActual },
            { label: "Attention Title", value: header.attentionTitle },
            { label: "Attention Name", value: header.attentionName },
            { label: "Attention Surname", value: header.attentionSurname },
            { label: "Attention Nickname", value: header.attentionNickname },
            { label: "Phone", value: header.phoneNumber },
            { label: "Office", value: header.officeNumber },
            { label: "Ext", value: header.ext },
          ]}
        />
      </Section>

      <Section title="Air Freight Charge">
        <DataTable
          columns={[
            { key: "originAirportCode", label: "Origin Code" },
            { key: "originAirportName", label: "Origin Name" },
            { key: "destinationAirportCode", label: "Dest Code" },
            { key: "destinationAirportName", label: "Dest Name" },
            { key: "transfer", label: "Transit" },
            { key: "placeOfReceive", label: "Place of Receive" },
            { key: "currency", label: "Currency" },
            { key: "min", label: "Min" },
            { key: "rateMinus45Kg", label: "-45" },
            { key: "ratePlus45Kg", label: "+45" },
            { key: "ratePlus100Kg", label: "+100" },
            { key: "ratePlus300Kg", label: "+300" },
            { key: "ratePlus500Kg", label: "+500" },
            { key: "ratePlus1000Kg", label: "+1000" },
            { key: "ssc", label: "SSC/KG" },
            { key: "fsc", label: "FSC/KG" },
            { key: "airline", label: "Airline" },
            { key: "frequency", label: "Frequency" },
            { key: "effectiveRate", label: "Effective" },
            { key: "validityRate", label: "Valid" },
            { key: "inquiryNo", label: "Inquiry No" },
          ]}
          rows={airFreight.rows || []}
        />
        {remarks ? (
          <div className="mt-2 text-sm text-slate-600 space-y-1">
            {remarks.cancellationRemarkText ? (
              <div>Cancellation: <span className="font-medium">{remarks.cancellationRemarkText}</span></div>
            ) : null}
            {remarks.sscFscRemarkText ? (
              <div>SSC/FSC: <span className="font-medium">{remarks.sscFscRemarkText}</span></div>
            ) : null}
            {(remarks.fhlFwbCurrency || remarks.fhlFwbAmount || remarks.fhlFwbPerText) ? (
              <div>FHL/FWB: <span className="font-medium">
                {remarks.fhlFwbCurrency} {remarks.fhlFwbAmount} {remarks.fhlFwbPerText}
              </span></div>
            ) : null}
            {remarks.additionalRemark ? (
              <div>Remark: <span className="font-medium">{remarks.additionalRemark}</span></div>
            ) : null}
          </div>
        ) : null}
      </Section>

      <Section title="Local Charge">
        <DataTable
          columns={[
            { key: "code", label: "Code" },
            { key: "name", label: "Name" },
            { key: "currency", label: "Currency" },
            { key: "minimum", label: "Minimum" },
            { key: "overMinimum", label: "Over Minimum" },
            { key: "unit", label: "Unit" },
            { key: "remarks", label: "Remarks" },
          ]}
          rows={local.rows || []}
        />
      </Section>

      <Section title="Customs Clearance">
        <DataTable
          columns={[
            { key: "code", label: "Code" },
            { key: "name", label: "Name" },
            { key: "currency", label: "Currency" },
            { key: "chargeRate", label: "Charge Rate" },
            { key: "unit", label: "Unit" },
            { key: "remarks", label: "Remarks" },
          ]}
          rows={customs.rows || []}
        />
      </Section>

      <Section title="Transport Charge">
        <DataTable
          columns={[
            { key: "code", label: "Code" },
            { key: "name", label: "Name" },
            { key: "currency", label: "Currency" },
            { key: "wheels4", label: "4W" },
            { key: "wheels6", label: "6W" },
            { key: "wheels10", label: "10W" },
            { key: "trailer20", label: "Trailer 20" },
            { key: "trailer40", label: "Trailer 40" },
            { key: "containerType", label: "Container Type" },
            { key: "unit", label: "Unit" },
            { key: "remarks", label: "Remarks" },
          ]}
          rows={transport.rows || []}
        />
      </Section>

      <Section title="Others Charge">
        <DataTable
          columns={[
            { key: "code", label: "Code" },
            { key: "name", label: "Name" },
            { key: "currency", label: "Currency" },
            { key: "chargeRate", label: "Charge Rate" },
            { key: "unit", label: "Unit" },
            { key: "remarks", label: "Remarks" },
          ]}
          rows={others.rows || []}
        />
      </Section>

      <Section title="Signatures">
        <InfoGrid
          items={[
            { label: "Credit Term (Days)", value: quotation.creditTermDays },
            { label: "Proposed By", value: quotation.signatureProposed?.name },
            { label: "Approved By", value: quotation.signatureApproved?.name },
          ]}
        />
      </Section>
    </div>
  );
}
