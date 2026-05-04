import React from "react";
import {
  formatNumber,
  getContainerQuantities,
  getDimensionString,
  getTotalVolume,
} from "../utils/seaExportCalculations";
import { normalizeScheduleFrequencyValue } from "../utils/scheduleFrequency";

const COLORS = {
  primary: "#005BAC",
  secondary: "#00ADEF",
  border: "#D8E2EE",
  surface: "#FFFFFF",
  surfaceAlt: "#EEF5FB",
  text: "#1F2A37",
  muted: "#667085",
};

const LOAD_TYPE_VALUES = new Set(["FCL", "LCL"]);
const SEA_SHIPMENT_TYPE_VALUES = new Set(["FH", "RO", "HA"]);

function normalizeOptionValue(value, allowedValues) {
  const normalized = String(value || "").trim().toUpperCase();
  return allowedValues.has(normalized) ? normalized : "";
}

function getResolvedLoadType(header = {}) {
  return (
    normalizeOptionValue(header.loadType, LOAD_TYPE_VALUES) ||
    normalizeOptionValue(header.shipmentType, LOAD_TYPE_VALUES) ||
    ""
  );
}

function getResolvedShipmentType(header = {}) {
  return (
    normalizeOptionValue(header.shipmentType2, SEA_SHIPMENT_TYPE_VALUES) ||
    normalizeOptionValue(header.shipmentType, SEA_SHIPMENT_TYPE_VALUES) ||
    ""
  );
}

function formatTransportQuantity(row, rateKey, quantityKey, fallbackQuantity) {
  const quantity = row?.[quantityKey];
  if (quantity !== undefined && quantity !== null && quantity !== "") {
    return formatNumber(quantity, 0) || "-";
  }
  const rate = Number(row?.[rateKey]);
  if (!Number.isFinite(rate) || rate === 0) return "-";
  return formatNumber(fallbackQuantity, 0) || "-";
}

function Section({ title, children, subtitle }) {
  return (
    <section
      style={{
        background: COLORS.surface,
        border: `1px solid ${COLORS.border}`,
        borderRadius: 16,
        padding: 20,
        marginBottom: 20,
      }}
    >
      <div style={{ marginBottom: 14 }}>
        <h3 style={{ margin: 0, color: COLORS.primary }}>{title}</h3>
        {subtitle ? (
          <p style={{ margin: "8px 0 0", color: COLORS.muted, lineHeight: 1.5 }}>
            {subtitle}
          </p>
        ) : null}
      </div>
      {children}
    </section>
  );
}

function DetailBlock({ title, items }) {
  return (
    <div style={{ marginTop: 16 }}>
      <div
        style={{
          fontSize: 12,
          fontWeight: 700,
          marginBottom: 10,
          textTransform: "uppercase",
          letterSpacing: "0.06em",
          color: COLORS.muted,
        }}
      >
        {title}
      </div>
      <InfoGrid items={items} />
    </div>
  );
}

function TableSection({
  title,
  rows,
  columns,
  rowKey,
  minWidth,
  remark,
  emptyMessage = "No rows",
}) {
  return (
    <div style={{ marginTop: 16 }}>
      <div
        style={{
          fontSize: 12,
          fontWeight: 700,
          marginBottom: 10,
          textTransform: "uppercase",
          letterSpacing: "0.06em",
          color: COLORS.muted,
        }}
      >
        {title}
      </div>
      <Table
        rowKey={rowKey}
        rows={rows}
        columns={columns}
        minWidth={minWidth}
        emptyMessage={emptyMessage}
      />
      {remark ? (
        <div style={{ marginTop: 12, color: COLORS.muted, whiteSpace: "pre-wrap" }}>
          {remark}
        </div>
      ) : null}
    </div>
  );
}

function InfoGrid({ items }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: 12,
      }}
    >
      {items.map((item) => (
        <div
          key={item.label}
          style={{
            border: `1px solid ${COLORS.border}`,
            borderRadius: 12,
            padding: "12px 14px",
            background: "#fff",
          }}
        >
          <div style={{ color: COLORS.muted, fontSize: 12, marginBottom: 4 }}>
            {item.label}
          </div>
          <div style={{ color: COLORS.text, fontWeight: 700 }}>
            {item.value || "-"}
          </div>
        </div>
      ))}
    </div>
  );
}

function Table({ columns, rows, rowKey, minWidth = 960, emptyMessage = "No rows" }) {
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", minWidth }}>
        <thead>
          <tr style={{ background: COLORS.surfaceAlt }}>
            {columns.map((column) => (
              <th
                key={column.key}
                style={{
                  border: `1px solid ${COLORS.border}`,
                  padding: "10px 8px",
                  textAlign: "left",
                  color: COLORS.primary,
                  fontSize: 12,
                }}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                style={{
                  border: `1px solid ${COLORS.border}`,
                  padding: "16px 8px",
                  fontSize: 13,
                  color: COLORS.muted,
                  textAlign: "center",
                }}
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row, index) => (
              <tr key={`${rowKey}-${String(row?.[rowKey] || "row")}-${index}`}>
                {columns.map((column) => (
                  <td
                    key={column.key}
                    style={{
                      border: `1px solid ${COLORS.border}`,
                      padding: "10px 8px",
                      fontSize: 13,
                      color: COLORS.text,
                      verticalAlign: "top",
                    }}
                  >
                    {column.render ? column.render(row) : row[column.key] || "-"}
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

export default function SeaExportQuotationView({
  quotation,
  onDownload,
  title = "Sea Export Quotation",
}) {
  if (!quotation) return null;

  const header = quotation.header || quotation.importHeader || quotation.triangleHeader || {};
  const cargoInformation = quotation.cargoInformation || {};
  const originCharge = quotation.originCharge || {};
  const freightCharge = quotation.freightCharge || {};
  const destinationCharge = quotation.destinationCharge || {};
  const quantities = getContainerQuantities(cargoInformation);
  const totalVolume = getTotalVolume(cargoInformation);
  const loadType = getResolvedLoadType(header);
  const shipmentType = getResolvedShipmentType(header);

  const originLocalRows = originCharge.localChargeAtOrigin?.rows || quotation.localCharge?.rows || [];
  const originCustomsRows =
    originCharge.customsClearanceChargeAtOrigin?.rows ||
    quotation.customsClearance?.rows ||
    [];
  const originTransportRows =
    originCharge.domesticTransportChargeAtOrigin?.rows ||
    quotation.transportCharge?.rows ||
    [];
  const oceanRows =
    freightCharge.oceanFreightCharge?.rows || quotation.oceanFreight?.rows || [];
  const surchargeRows =
    freightCharge.oceanFreightSurcharge?.rows || quotation.othersCharge?.rows || [];
  const destinationLocalRows = destinationCharge.localChargeAtDestination?.rows || [];
  const destinationCustomsRows =
    destinationCharge.customsClearanceChargeAtDestination?.rows || [];
  const destinationTransportRows =
    destinationCharge.domesticTransportChargeAtDestination?.rows || [];

  const buildChargeColumns = (includeInquiry = false) => [
    { key: "itemChargeCode", label: "Item Charge", render: (row) => row.itemChargeCode || row.code || "-" },
    { key: "itemChargeName", label: "Item Charge Name", render: (row) => row.itemChargeName || row.name || "-" },
    { key: "currency", label: "Currency" },
    { key: "rate20", label: "20' Rate", render: (row) => formatNumber(row.rate20 ?? row.rates?.["20"] ?? 0) },
    { key: "rate40", label: "40' Rate", render: (row) => formatNumber(row.rate40 ?? row.rates?.["40"] ?? 0) },
    { key: "rate45", label: "45' Rate", render: (row) => formatNumber(row.rate45 ?? row.rates?.["45"] ?? 0) },
    { key: "rateLCL", label: "LCL", render: (row) => formatNumber(row.rateLCL ?? row.rates?.LCL ?? 0) },
    { key: "containerType", label: "Container Type" },
    { key: "unit", label: "Unit" },
    { key: "remark", label: "Remark", render: (row) => row.remark || row.remarks || "-" },
    ...(includeInquiry
      ? [{ key: "inquiryNo", label: "Inquiry", render: (row) => row.inquiryNo || "-" }]
      : []),
  ];

  const transportColumns = [
    { key: "itemChargeCode", label: "Item Charge", render: (row) => row.itemChargeCode || row.code || "-" },
    { key: "itemChargeName", label: "Item Charge Name", render: (row) => row.itemChargeName || row.name || "-" },
    { key: "fromCity", label: "From (City)", render: (row) => row.fromCity || row.originCity || "-" },
    { key: "fromAddress", label: "From (Address)", render: (row) => row.fromAddress || row.pickupAddress || "-" },
    { key: "toCity", label: "To (City)", render: (row) => row.toCity || row.destinationCity || "-" },
    { key: "toAddress", label: "To (Address)", render: (row) => row.toAddress || row.deliveryAddress || "-" },
    { key: "currency", label: "Currency" },
    { key: "wheels4", label: "4 Wheels Rate", render: (row) => formatNumber(row.wheels4 || 0) },
    {
      key: "wheels4Quantity",
      label: "4 Wheels Qty",
      render: (row) => formatTransportQuantity(row, "wheels4", "wheels4Quantity", 1),
    },
    { key: "wheels6", label: "6 Wheels Rate", render: (row) => formatNumber(row.wheels6 || 0) },
    {
      key: "wheels6Quantity",
      label: "6 Wheels Qty",
      render: (row) => formatTransportQuantity(row, "wheels6", "wheels6Quantity", 1),
    },
    { key: "wheels10", label: "10 Wheels Rate", render: (row) => formatNumber(row.wheels10 || 0) },
    {
      key: "wheels10Quantity",
      label: "10 Wheels Qty",
      render: (row) =>
        formatTransportQuantity(row, "wheels10", "wheels10Quantity", 1),
    },
    { key: "trailer20", label: "Trailer 20' Rate", render: (row) => formatNumber(row.trailer20 || 0) },
    {
      key: "trailer20Quantity",
      label: "Trailer 20' Qty",
      render: (row) =>
        formatTransportQuantity(
          row,
          "trailer20",
          "trailer20Quantity",
          quantities.quantity20,
        ),
    },
    { key: "trailer40", label: "Trailer 40' Rate", render: (row) => formatNumber(row.trailer40 || 0) },
    {
      key: "trailer40Quantity",
      label: "Trailer 40' Qty",
      render: (row) =>
        formatTransportQuantity(
          row,
          "trailer40",
          "trailer40Quantity",
          quantities.quantity40 + quantities.quantity45,
        ),
    },
    { key: "containerType", label: "Container Type" },
    { key: "unit", label: "Unit" },
    { key: "remark", label: "Remark", render: (row) => row.remark || row.remarks || "-" },
  ];

  const chargeColumns = buildChargeColumns();
  const surchargeChargeColumns = buildChargeColumns(true);

  const oceanColumns = [
    { key: "placeOfReceiptCode", label: "Place of Receipt Code" },
    { key: "placeOfReceiptName", label: "Place of Receipt Name" },
    { key: "portOfLoadingCode", label: "Port of Loading Code", render: (row) => row.portOfLoadingCode || row.originPortCode || "-" },
    { key: "portOfLoadingName", label: "Port of Loading Name", render: (row) => row.portOfLoadingName || row.originPortName || "-" },
    { key: "portOfDischargeCode", label: "Port of Discharge Code", render: (row) => row.portOfDischargeCode || row.destinationPortCode || "-" },
    { key: "portOfDischargeName", label: "Port of Discharge Name", render: (row) => row.portOfDischargeName || row.destinationPortName || "-" },
    { key: "placeOfDeliveryCode", label: "Place of Delivery Code" },
    { key: "placeOfDeliveryName", label: "Place of Delivery Name" },
    { key: "finalDestination", label: "Final Destination" },
    { key: "currency", label: "Currency" },
    { key: "rate20", label: "20'", render: (row) => formatNumber(row.rate20 ?? row.rates?.["20"] ?? 0) },
    { key: "rate40", label: "40'", render: (row) => formatNumber(row.rate40 ?? row.rates?.["40"] ?? 0) },
    { key: "rate45", label: "45'", render: (row) => formatNumber(row.rate45 ?? row.rates?.["45"] ?? 0) },
    { key: "rateLCL", label: "LCL", render: (row) => formatNumber(row.rateLCL ?? row.rates?.LCL ?? 0) },
    { key: "containerType", label: "Container Type" },
    { key: "dimension", label: "Dimension", render: (row) => row.dimension || getDimensionString(row) || "-" },
    { key: "volumeCBM", label: "Volume (CBM)", render: (row) => formatNumber(row.volumeCBM || totalVolume) },
    { key: "shippingLine", label: "Shipping Line" },
    {
      key: "etd",
      label: "ETD",
      render: (row) => normalizeScheduleFrequencyValue(row.etd) || "-",
    },
    {
      key: "cls",
      label: "CLS",
      render: (row) =>
        normalizeScheduleFrequencyValue(row.cls, { includeTime: true }) || "-",
    },
    { key: "transitTime", label: "Transit Time" },
    {
      key: "freetime",
      label: "Free Time",
      render: (row) =>
        [row.freetimeDEM, row.freetimeDET, row.freetimeDay]
          .map((value) => value || "-")
          .join(" / "),
    },
    { key: "remark", label: "Remark", render: (row) => row.remark || row.remarks || "-" },
    { key: "inquiryNo", label: "Inquiry No." },
  ];

  return (
    <div className="quotation-sheet">
      <Section title={title}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
          <div>
            <div style={{ color: COLORS.muted, fontSize: 12 }}>Quotation No.</div>
            <div style={{ color: COLORS.text, fontSize: 24, fontWeight: 800 }}>
              {header.quotationNo || quotation.quotationNo || "-"}
            </div>
            <div style={{ marginTop: 4, color: COLORS.muted }}>
              Status: {header.quotationStatus || "-"}
            </div>
          </div>
          {onDownload ? (
            <button className="quotation-btn quotation-btn-primary" onClick={onDownload}>
              Download Excel
            </button>
          ) : null}
        </div>
      </Section>

      <Section title="Quotation Details">
        <DetailBlock
          title="Document Setup"
          items={[
            { label: "Date of Issue", value: header.dateOfIssue },
            { label: "Time of Issue", value: header.timeOfIssue },
            { label: "Quotation No.", value: header.quotationNo || quotation.quotationNo },
            { label: "Revision No.", value: header.subQuotationNo },
            { label: "Quotation Effective", value: header.quotationEffective },
            { label: "Quotation Valid", value: header.quotationValid },
            { label: "Incoterm", value: header.incoterm },
            { label: "Load Type", value: loadType },
            { label: "Shipment Type", value: shipmentType },
            { label: "Inquiry Type", value: header.inquiryType },
            { label: "Inquiry No.", value: header.inquiryNo },
          ]}
        />
        <DetailBlock
          title="Customer Setup"
          items={[
            { label: "Customer", value: header.customerName },
            { label: "Consigned Shipment By", value: header.consignedShipmentBy },
            { label: "Actual Customer", value: header.actualCustomer },
            { label: "Vertical Customer", value: header.verticalCustomer },
            { label: "Vertical Consigned", value: header.verticalConsigned },
            { label: "Vertical Actual", value: header.verticalActual },
          ]}
        />
        <DetailBlock
          title="Attention & Contact"
          items={[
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

      <Section title="Cargo Information">
        <InfoGrid
          items={[
            { label: "Goods Description", value: cargoInformation.goodsDescription },
            ...(loadType === "LCL"
              ? [
                  { label: "Quantity", value: cargoInformation.lclQuantity },
                  { label: "Unit", value: cargoInformation.lclUnit },
                ]
              : [
                  { label: "Quantity 20'", value: quantities.quantity20 },
                  { label: "Quantity 40'", value: quantities.quantity40 },
                  { label: "Quantity 45'", value: quantities.quantity45 },
                  { label: "Total Containers", value: quantities.total },
                ]),
            { label: "Total Volume (CBM)", value: formatNumber(totalVolume) },
            { label: "Weight (Kg)", value: formatNumber(cargoInformation.weightKg || 0) },
            { label: "Temperature Range (℃)", value: cargoInformation.specialConditions?.temperatureRange },
            { label: "Hazmat Class", value: cargoInformation.specialConditions?.hazmatClass },
            { label: "UN Number", value: cargoInformation.specialConditions?.unNumber },
            { label: "Stackable", value: cargoInformation.specialConditions?.stackable },
          ]}
        />
        {(cargoInformation.dimensions || []).length ? (
          <TableSection
            title="Dimensions"
            rowKey="key"
            rows={(cargoInformation.dimensions || []).map((row, index) => ({
              ...row,
              dimension: row.dimension || getDimensionString(row),
              volumeCBM: formatNumber(row.volumeCBM),
              key: `${row.dimension || "dimension"}-${index}`,
            }))}
            columns={[
              { key: "width", label: "Width" },
              { key: "length", label: "Length" },
              { key: "height", label: "Height" },
              { key: "dimension", label: "Dimension" },
              { key: "volumeCBM", label: "Volume (CBM)" },
            ]}
          />
        ) : null}
      </Section>

      <Section
        title="Origin Charge"
        subtitle={originCharge.localChargeAtOrigin?.description}
      >
        <TableSection
          title="Local Charge at Origin"
          rowKey="itemChargeCode"
          rows={originLocalRows}
          columns={chargeColumns}
          remark={
            originCharge.localChargeAtOrigin?.remarks ||
            quotation.localCharge?.remarks
          }
        />
        <TableSection
          title="Customs Clearance Charge at Origin"
          rowKey="itemChargeCode"
          rows={originCustomsRows}
          columns={chargeColumns}
        />
        <TableSection
          title="Domestic Transport Charge at Origin"
          rowKey="itemChargeCode"
          rows={originTransportRows}
          columns={transportColumns}
          minWidth={1820}
          remark={originCharge.domesticTransportChargeAtOrigin?.notes}
        />
      </Section>

      <Section title="Freight Charge">
        <TableSection
          title="Ocean Freight Charge"
          rowKey="inquiryNo"
          rows={oceanRows}
          columns={oceanColumns}
        />
        <TableSection
          title="Ocean Freight Surcharge"
          rowKey="itemChargeCode"
          rows={surchargeRows}
          columns={surchargeChargeColumns}
          remark={freightCharge.oceanFreightSurcharge?.remarks}
        />
      </Section>

      <Section title="Destination Charge">
        <TableSection
          title="Local Charge at Destination"
          rowKey="itemChargeCode"
          rows={destinationLocalRows}
          columns={chargeColumns}
          remark={destinationCharge.localChargeAtDestination?.remarks}
        />
        <TableSection
          title="Customs Clearance Charge at Destination"
          rowKey="itemChargeCode"
          rows={destinationCustomsRows}
          columns={chargeColumns}
        />
        <TableSection
          title="Domestic Transport Charge at Destination"
          rowKey="itemChargeCode"
          rows={destinationTransportRows}
          columns={transportColumns}
          minWidth={1820}
          remark={destinationCharge.domesticTransportChargeAtDestination?.notes}
        />
      </Section>

      <Section title="Footer">
        <DetailBlock
          title="Footer Details"
          items={[
            { label: "Credit Term (Days)", value: quotation.creditTermDays },
            { label: "Footer Remark", value: quotation.footerRemark },
          ]}
        />
      </Section>

      <Section title="Signature">
        <DetailBlock
          title="Proposed By"
          items={[
            { label: "Name", value: quotation.signatureProposed?.name },
            { label: "Company", value: quotation.signatureProposed?.company },
            { label: "Phone", value: quotation.signatureProposed?.phoneNo },
            { label: "Office", value: quotation.signatureProposed?.officeNo },
            { label: "Ext", value: quotation.signatureProposed?.ext },
          ]}
        />
        <DetailBlock
          title="Approved By"
          items={[
            { label: "Name", value: quotation.signatureApproved?.name },
            { label: "Company", value: quotation.signatureApproved?.company },
            { label: "Phone", value: quotation.signatureApproved?.phoneNo },
            { label: "Office", value: quotation.signatureApproved?.officeNo },
            { label: "Ext", value: quotation.signatureApproved?.ext },
          ]}
        />
      </Section>
    </div>
  );
}
