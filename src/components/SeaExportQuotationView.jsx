import React from "react";
import {
  calculateChargeRowTotal,
  calculateOceanRowTotal,
  calculateTransportRowTotal,
  formatCurrencyTotals,
  formatNumber,
  getContainerQuantities,
  getDimensionString,
  getTotalVolume,
  groupTotalsByCurrency,
  mergeCurrencyTotals,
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

function Summary({ label, totals }) {
  return (
    <div
      style={{
        marginTop: 14,
        border: `1px solid ${COLORS.border}`,
        borderRadius: 12,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.8fr 1fr 1fr",
          background: COLORS.surfaceAlt,
          fontSize: 12,
          fontWeight: 700,
          color: COLORS.primary,
        }}
      >
        <div style={{ padding: "10px 14px" }} />
        <div style={{ padding: "10px 14px", borderLeft: `1px solid ${COLORS.border}` }}>
          Local Price
        </div>
        <div style={{ padding: "10px 14px", borderLeft: `1px solid ${COLORS.border}` }}>
          Total Price
        </div>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.8fr 1fr 1fr",
          fontSize: 14,
        }}
      >
        <div style={{ padding: "12px 14px", fontWeight: 700 }}>{label}</div>
        <div style={{ padding: "12px 14px", borderLeft: `1px solid ${COLORS.border}` }}>
          {formatCurrencyTotals(totals)}
        </div>
        <div style={{ padding: "12px 14px", borderLeft: `1px solid ${COLORS.border}` }}>
          {formatCurrencyTotals(totals)}
        </div>
      </div>
    </div>
  );
}

function Table({ columns, rows, rowKey, minWidth = 960 }) {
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
          {rows.map((row, index) => (
            <tr key={row[rowKey] || `${rowKey}-${index}`}>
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
          ))}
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

  const originTotals = mergeCurrencyTotals(
    groupTotalsByCurrency(originLocalRows, (row) =>
      calculateChargeRowTotal(row, cargoInformation, loadType),
    ),
    groupTotalsByCurrency(originCustomsRows, (row) =>
      calculateChargeRowTotal(row, cargoInformation, loadType),
    ),
    groupTotalsByCurrency(originTransportRows, (row) =>
      calculateTransportRowTotal(row, cargoInformation),
    ),
  );
  const freightTotals = mergeCurrencyTotals(
    groupTotalsByCurrency(oceanRows, (row) =>
      calculateOceanRowTotal(row, cargoInformation, loadType),
    ),
    groupTotalsByCurrency(surchargeRows, (row) =>
      calculateChargeRowTotal(row, cargoInformation, loadType),
    ),
  );
  const destinationTotals = mergeCurrencyTotals(
    groupTotalsByCurrency(destinationLocalRows, (row) =>
      calculateChargeRowTotal(row, cargoInformation, loadType),
    ),
    groupTotalsByCurrency(destinationCustomsRows, (row) =>
      calculateChargeRowTotal(row, cargoInformation, loadType),
    ),
    groupTotalsByCurrency(destinationTransportRows, (row) =>
      calculateTransportRowTotal(row, cargoInformation),
    ),
  );
  const grandTotals = mergeCurrencyTotals(
    originTotals,
    freightTotals,
    destinationTotals,
  );

  const buildChargeColumns = (includeInquiry = false) => [
    { key: "itemChargeCode", label: "Item Charge", render: (row) => row.itemChargeCode || row.code || "-" },
    { key: "itemChargeName", label: "Item Charge Name", render: (row) => row.itemChargeName || row.name || "-" },
    { key: "currency", label: "Currency" },
    { key: "rate20", label: "20' Rate", render: (row) => formatNumber(row.rate20 ?? row.rates?.["20"] ?? 0) },
    { key: "quantity20", label: "20' Qty", render: (row) => formatNumber(row.quantity20 ?? row.quantities?.["20"] ?? quantities.quantity20, 0) || "-" },
    { key: "rate40", label: "40' Rate", render: (row) => formatNumber(row.rate40 ?? row.rates?.["40"] ?? 0) },
    { key: "quantity40", label: "40' Qty", render: (row) => formatNumber(row.quantity40 ?? row.quantities?.["40"] ?? quantities.quantity40, 0) || "-" },
    { key: "rate45", label: "45' Rate", render: (row) => formatNumber(row.rate45 ?? row.rates?.["45"] ?? 0) },
    { key: "quantity45", label: "45' Qty", render: (row) => formatNumber(row.quantity45 ?? row.quantities?.["45"] ?? quantities.quantity45, 0) || "-" },
    { key: "rateLCL", label: "LCL", render: (row) => formatNumber(row.rateLCL ?? row.rates?.LCL ?? 0) },
    { key: "containerType", label: "Container Type" },
    { key: "unit", label: "Unit" },
    {
      key: "total",
      label: "Total",
      render: (row) =>
        formatNumber(calculateChargeRowTotal(row, cargoInformation, loadType)),
    },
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
    {
      key: "total",
      label: "Total",
      render: (row) => formatNumber(calculateTransportRowTotal(row, cargoInformation)),
    },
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
    { key: "freetime", label: "Freetime", render: (row) => `${row.freetimeDEM || "-"} / ${row.freetimeDET || "-"}` },
    {
      key: "total",
      label: "Total",
      render: (row) => formatNumber(calculateOceanRowTotal(row, cargoInformation, loadType)),
    },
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
          <div style={{ marginTop: 16 }}>
            <Table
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
          </div>
        ) : null}
      </Section>

      <Section
        title="Origin Charge"
        subtitle={originCharge.localChargeAtOrigin?.description}
      >
        {originLocalRows.length ? <Table rowKey="itemChargeCode" rows={originLocalRows} columns={chargeColumns} /> : null}
        <Summary label="Total Origin Charge:" totals={groupTotalsByCurrency(originLocalRows, (row) => calculateChargeRowTotal(row, cargoInformation, loadType))} />
        {originCustomsRows.length ? (
          <>
            <div style={{ height: 16 }} />
            <Table rowKey="itemChargeCode" rows={originCustomsRows} columns={chargeColumns} />
            <Summary label="Total Customs Clearance Charge (At Origin):" totals={groupTotalsByCurrency(originCustomsRows, (row) => calculateChargeRowTotal(row, cargoInformation, loadType))} />
          </>
        ) : null}
        {originTransportRows.length ? (
          <>
            <div style={{ height: 16 }} />
            <Table rowKey="itemChargeCode" rows={originTransportRows} columns={transportColumns} minWidth={1820} />
            {originCharge.domesticTransportChargeAtOrigin?.notes ? (
              <div style={{ marginTop: 12, color: COLORS.muted, whiteSpace: "pre-wrap" }}>
                {originCharge.domesticTransportChargeAtOrigin.notes}
              </div>
            ) : null}
            <Summary label="Grand Total at Origin" totals={originTotals} />
          </>
        ) : null}
      </Section>

      <Section title="Freight Charge">
        {oceanRows.length ? <Table rowKey="inquiryNo" rows={oceanRows} columns={oceanColumns} /> : null}
        <Summary label="Total Ocean Freight Charge:" totals={groupTotalsByCurrency(oceanRows, (row) => calculateOceanRowTotal(row, cargoInformation, loadType))} />
        {surchargeRows.length ? (
          <>
            <div style={{ height: 16 }} />
            <Table rowKey="itemChargeCode" rows={surchargeRows} columns={surchargeChargeColumns} />
            {freightCharge.oceanFreightSurcharge?.remarks ? (
              <div style={{ marginTop: 12, color: COLORS.muted }}>
                {freightCharge.oceanFreightSurcharge.remarks}
              </div>
            ) : null}
            <Summary label="Grand Total Freight Charge" totals={freightTotals} />
          </>
        ) : null}
      </Section>

      <Section title="Destination Charge">
        {destinationLocalRows.length ? <Table rowKey="itemChargeCode" rows={destinationLocalRows} columns={chargeColumns} /> : null}
        {destinationLocalRows.length ? (
          <Summary label="Total Local Charge (At Destination):" totals={groupTotalsByCurrency(destinationLocalRows, (row) => calculateChargeRowTotal(row, cargoInformation, loadType))} />
        ) : null}
        {destinationCustomsRows.length ? (
          <>
            <div style={{ height: 16 }} />
            <Table rowKey="itemChargeCode" rows={destinationCustomsRows} columns={chargeColumns} />
            <Summary label="Total Customs Clearance Charge (At Destination):" totals={groupTotalsByCurrency(destinationCustomsRows, (row) => calculateChargeRowTotal(row, cargoInformation, loadType))} />
          </>
        ) : null}
        {destinationTransportRows.length ? (
          <>
            <div style={{ height: 16 }} />
            <Table rowKey="itemChargeCode" rows={destinationTransportRows} columns={transportColumns} minWidth={1820} />
            {destinationCharge.domesticTransportChargeAtDestination?.notes ? (
              <div style={{ marginTop: 12, color: COLORS.muted, whiteSpace: "pre-wrap" }}>
                {destinationCharge.domesticTransportChargeAtDestination.notes}
              </div>
            ) : null}
            <Summary label="Grand Total at Destination" totals={destinationTotals} />
          </>
        ) : null}
        <Summary label="Grand Total" totals={grandTotals} />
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
