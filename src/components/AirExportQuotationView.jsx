import React from "react";
import { DataTable, InfoGrid, QuotationHeader, Section } from "./QuotationViewElements";

function DetailBlock({ title, items }) {
  return (
    <div style={{ marginTop: 16 }}>
      <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.06em", color: "#475467" }}>
        {title}
      </div>
      <InfoGrid items={items} />
    </div>
  );
}

function hasText(value) {
  if (value === null || value === undefined) return false;
  return String(value).trim() !== "";
}

function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function calculateLocalTotal(row) {
  return Math.max(toNumber(row.minimum), toNumber(row.overMinimum) * toNumber(row.quantity));
}

function calculateCustomsTotal(row) {
  return toNumber(row.chargeRate) * toNumber(row.quantity);
}

function calculateTransportTotal(row) {
  return (
    toNumber(row.wheels4) * toNumber(row.wheels4Quantity ?? row.quantities?.wheels4) +
    toNumber(row.wheels6) * toNumber(row.wheels6Quantity ?? row.quantities?.wheels6) +
    toNumber(row.wheels10) * toNumber(row.wheels10Quantity ?? row.quantities?.wheels10)
  );
}

function resolveAirRate(row) {
  const quantity = toNumber(row.quantity);
  if (quantity >= 1000) return toNumber(row.ratePlus1000Kg);
  if (quantity >= 500) return toNumber(row.ratePlus500Kg);
  if (quantity >= 100) return toNumber(row.ratePlus100Kg);
  if (quantity >= 45) return toNumber(row.ratePlus45Kg);
  if (quantity > 0) return toNumber(row.rateMinus45Kg);
  return 0;
}

function calculateAirTotal(row) {
  return Math.max(toNumber(row.min), resolveAirRate(row) * toNumber(row.quantity));
}

function calculateSurchargeTotal(row) {
  return toNumber(row.chargeRate) * toNumber(row.quantity);
}

function normalizeOriginLocal(quotation) {
  return quotation.originCharge?.localChargeAtOrigin?.rows || quotation.localCharge?.rows || [];
}

function normalizeOriginCustoms(quotation) {
  return quotation.originCharge?.customsClearanceChargeAtOrigin?.rows || quotation.customsClearance?.rows || [];
}

function normalizeOriginTransport(quotation) {
  return quotation.originCharge?.domesticTransportChargeAtOrigin?.rows || quotation.transportCharge?.rows || [];
}

function normalizeAirFreight(quotation) {
  return quotation.freightCharge?.airFreightCharge?.rows || quotation.airFreight?.rows || [];
}

function normalizeSurcharge(quotation) {
  return quotation.freightCharge?.airFreightSurcharge?.rows || quotation.othersCharge?.rows || [];
}

function normalizeDestinationLocal(quotation) {
  return quotation.destinationCharge?.localChargeAtDestination?.rows || [];
}

function normalizeDestinationCustoms(quotation) {
  return quotation.destinationCharge?.customsClearanceChargeAtDestination?.rows || [];
}

function normalizeDestinationTransport(quotation) {
  return quotation.destinationCharge?.domesticTransportChargeAtDestination?.rows || [];
}

export default function AirExportQuotationView({
  quotation,
  onDownload,
  title = "Air Export Quotation",
}) {
  if (!quotation) return null;

  const header = quotation.airHeader || quotation.header || {};
  const cargo = quotation.cargoInformation || {};
  const originLocalRows = normalizeOriginLocal(quotation);
  const originCustomsRows = normalizeOriginCustoms(quotation);
  const originTransportRows = normalizeOriginTransport(quotation);
  const airFreightRows = normalizeAirFreight(quotation);
  const surchargeRows = normalizeSurcharge(quotation);
  const destinationLocalRows = normalizeDestinationLocal(quotation);
  const destinationCustomsRows = normalizeDestinationCustoms(quotation);
  const destinationTransportRows = normalizeDestinationTransport(quotation);
  const dimensions = cargo.dimensions || [];
  const originLocalRemark =
    quotation.originCharge?.localChargeAtOrigin?.remarksText ||
    quotation.localCharge?.remarksText ||
    "Remarks: ***Subject to VAT 7%***";
  const destinationLocalRemark =
    quotation.destinationCharge?.localChargeAtDestination?.remarksText ||
    "Remarks: ***Subject to VAT 7%***";
  const airRemarks = quotation.freightCharge?.airFreightCharge?.remarks || quotation.airFreightRemarks || {};
  const surchargeRemark =
    quotation.freightCharge?.airFreightSurcharge?.remarksText ||
    "Remarks: ***Any cancellation/ amend/ no show is subject to additional charges once booking is made***";
  const originNotes =
    quotation.originCharge?.domesticTransportChargeAtOrigin?.notesText ||
    quotation.transportCharge?.notesText ||
    quotation.transportCharge?.notes ||
    "";
  const destinationNotes =
    quotation.destinationCharge?.domesticTransportChargeAtDestination?.notesText || "";
  const originFhl =
    quotation.originCharge?.domesticTransportChargeAtOrigin?.rateSubjectToFhlFwb ||
    {
      currency: quotation.airFreightRemarks?.fhlFwbCurrency || "THB",
      amount: quotation.airFreightRemarks?.fhlFwbAmount || "400",
      perText: quotation.airFreightRemarks?.fhlFwbPerText || "per HAWB.",
    };
  const destinationFhl =
    quotation.destinationCharge?.domesticTransportChargeAtDestination?.rateSubjectToFhlFwb ||
    { currency: "THB", amount: "400", perText: "per HAWB." };

  return (
    <div className="quotation-sheet">
      <QuotationHeader
        title={title}
        quotationNo={header.quotationNo}
        status={header.quotationStatus}
        subtitle={header.customerName ? `Customer: ${header.customerName}` : ""}
        meta={[
          { label: "Effective", value: header.quotationEffective },
          { label: "Valid", value: header.quotationValid },
          { label: "Shipment", value: header.shipmentType },
          { label: "Inquiry", value: header.inquiryType },
        ]}
        onDownload={onDownload}
      />

      <Section title="Quotation Details" delay={60}>
        <DetailBlock
          title="Document Setup"
          items={[
            { label: "Date of Issue", value: header.dateOfIssue },
            { label: "Time of Issue", value: header.timeOfIssue },
            { label: "Quotation No.", value: header.quotationNo },
            { label: "Revision No.", value: header.subQuotationNo },
            { label: "Status", value: header.quotationStatus },
            { label: "Incoterm", value: header.incoterm },
            { label: "Effective", value: header.quotationEffective },
            { label: "Valid", value: header.quotationValid },
            { label: "Shipment Type", value: header.shipmentType },
            { label: "Inquiry Type", value: header.inquiryType },
          ]}
        />
        <DetailBlock
          title="Customer Setup"
          items={[
            { label: "Customer", value: header.customerName },
            { label: "Consigned By", value: header.consignedShipmentBy },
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

      <Section title="Cargo Information" delay={120}>
        <InfoGrid
          items={[
            { label: "Goods Description", value: cargo.goodsDescription },
            { label: "Quantity Pallet", value: cargo.quantityPallet },
            { label: "Quantity Carton", value: cargo.quantityCarton },
            { label: "Weight (Kg)", value: cargo.weightKg },
            { label: "Temperature Range (*C)", value: cargo.temperatureRange },
            { label: "Hazmat Class", value: cargo.hazmatClass },
            { label: "UN Number", value: cargo.unNumber },
            { label: "Stackable", value: cargo.stackable },
          ]}
        />
        <DataTable
          columns={[
            { key: "width", label: "Width", numeric: true },
            { key: "length", label: "Length", numeric: true },
            { key: "height", label: "Height", numeric: true },
          ]}
          rows={dimensions}
          emptyMessage="No dimensions"
        />
      </Section>

      <Section title="Origin Charge" delay={180}>
        <DataTable
          columns={[
            { key: "itemChargeCode", label: "Item Charge" },
            { key: "itemChargeName", label: "Item Charge Name" },
            { key: "currency", label: "Currency" },
            { key: "minimum", label: "Minimum", numeric: true },
            { key: "overMinimum", label: "Over Minimum", numeric: true },
            { key: "unit", label: "Unit" },
            { key: "quantity", label: "Quantity", numeric: true },
            { key: "total", label: "Total", numeric: true, render: (row) => row.total ?? calculateLocalTotal(row) },
            { key: "remark", label: "Remark", render: (row) => row.remark ?? row.remarks },
          ]}
          rows={originLocalRows}
          emptyMessage="No local charge rows"
        />
        {hasText(originLocalRemark) ? <div className="quotation-remarks">{originLocalRemark}</div> : null}
        <DataTable
          columns={[
            { key: "itemChargeCode", label: "Item Charge" },
            { key: "itemChargeName", label: "Item Charge Name" },
            { key: "currency", label: "Currency" },
            { key: "chargeRate", label: "Charge Rate", numeric: true },
            { key: "unit", label: "Unit" },
            { key: "quantity", label: "Quantity", numeric: true },
            { key: "total", label: "Total", numeric: true, render: (row) => row.total ?? calculateCustomsTotal(row) },
            { key: "remark", label: "Remark", render: (row) => row.remark ?? row.remarks },
          ]}
          rows={originCustomsRows}
          emptyMessage="No customs rows"
        />
        <DataTable
          columns={[
            { key: "itemChargeCode", label: "Item Charge" },
            { key: "itemChargeName", label: "Item Charge Name" },
            { key: "fromCity", label: "From City" },
            { key: "fromAddress", label: "From Address" },
            { key: "toCity", label: "To City" },
            { key: "toAddress", label: "To Address" },
            { key: "currency", label: "Currency" },
            { key: "wheels4", label: "4 Wheels Rate", numeric: true },
            { key: "wheels4Quantity", label: "4 Wheels Qty", numeric: true, render: (row) => row.wheels4Quantity ?? row.quantities?.wheels4 },
            { key: "wheels6", label: "6 Wheels Rate", numeric: true },
            { key: "wheels6Quantity", label: "6 Wheels Qty", numeric: true, render: (row) => row.wheels6Quantity ?? row.quantities?.wheels6 },
            { key: "wheels10", label: "10 Wheels Rate", numeric: true },
            { key: "wheels10Quantity", label: "10 Wheels Qty", numeric: true, render: (row) => row.wheels10Quantity ?? row.quantities?.wheels10 },
            { key: "unit", label: "Unit" },
            { key: "total", label: "Total", numeric: true, render: (row) => row.total ?? calculateTransportTotal(row) },
            { key: "remark", label: "Remark", render: (row) => row.remark ?? row.remarks },
          ]}
          rows={originTransportRows}
          emptyMessage="No transport rows"
        />
        {(hasText(originNotes) || hasText(originFhl.amount)) ? (
          <div className="quotation-remarks">
            {hasText(originNotes) ? <div>{originNotes}</div> : null}
            {hasText(originFhl.amount) ? (
              <div>
                FHL/FWB: <span className="font-medium">{originFhl.currency} {originFhl.amount} {originFhl.perText}</span>
              </div>
            ) : null}
          </div>
        ) : null}
      </Section>

      <Section title="Freight Charge" delay={240}>
        <DataTable
          columns={[
            { key: "originAirportCode", label: "Origin Code" },
            { key: "originAirportName", label: "Origin Name" },
            { key: "destinationAirportCode", label: "Destination Code" },
            { key: "destinationAirportName", label: "Destination Name" },
            { key: "transit", label: "Transit", render: (row) => row.transit ?? row.transfer },
            { key: "finalDestination", label: "Final Destination" },
            { key: "currency", label: "Currency" },
            { key: "min", label: "Min", numeric: true },
            { key: "rateMinus45Kg", label: "-45 Kg", numeric: true },
            { key: "ratePlus45Kg", label: "+45 Kg", numeric: true },
            { key: "ratePlus100Kg", label: "+100 Kg", numeric: true },
            { key: "ratePlus500Kg", label: "+500 Kg", numeric: true },
            { key: "ratePlus1000Kg", label: "+1,000 Kg", numeric: true },
            { key: "airline", label: "Airline" },
            { key: "quantity", label: "Quantity", numeric: true },
            { key: "total", label: "Total", numeric: true, render: (row) => row.total ?? calculateAirTotal(row) },
            { key: "inquiryNo", label: "Inquiry No." },
            { key: "remark", label: "Remarks", render: (row) => row.remark ?? row.remarks },
          ]}
          rows={airFreightRows}
          emptyMessage="No air freight rows"
        />
        {(hasText(airRemarks.cancellationRemarkText) || hasText(airRemarks.sscFscRemarkText)) ? (
          <div className="quotation-remarks">
            {hasText(airRemarks.cancellationRemarkText) ? <div>{airRemarks.cancellationRemarkText}</div> : null}
            {hasText(airRemarks.sscFscRemarkText) ? <div>{airRemarks.sscFscRemarkText}</div> : null}
          </div>
        ) : null}
        <DataTable
          columns={[
            { key: "itemChargeCode", label: "Item Charge" },
            { key: "itemChargeName", label: "Item Charge Name" },
            { key: "currency", label: "Currency" },
            { key: "chargeRate", label: "Charge Rate", numeric: true },
            { key: "unit", label: "Unit" },
            { key: "quantity", label: "Quantity", numeric: true },
            { key: "total", label: "Total", numeric: true, render: (row) => row.total ?? calculateSurchargeTotal(row) },
            { key: "remark", label: "Remark", render: (row) => row.remark ?? row.remarks },
            { key: "inquiryNo", label: "Inquiry No." },
          ]}
          rows={surchargeRows}
          emptyMessage="No surcharge rows"
        />
        {hasText(surchargeRemark) ? <div className="quotation-remarks">{surchargeRemark}</div> : null}
      </Section>

      <Section title="Destination Charge" delay={300}>
        <DataTable
          columns={[
            { key: "itemChargeCode", label: "Item Charge" },
            { key: "itemChargeName", label: "Item Charge Name" },
            { key: "currency", label: "Currency" },
            { key: "minimum", label: "Minimum", numeric: true },
            { key: "overMinimum", label: "Over Minimum", numeric: true },
            { key: "unit", label: "Unit" },
            { key: "quantity", label: "Quantity", numeric: true },
            { key: "total", label: "Total", numeric: true, render: (row) => row.total ?? calculateLocalTotal(row) },
            { key: "remark", label: "Remark", render: (row) => row.remark ?? row.remarks },
          ]}
          rows={destinationLocalRows}
          emptyMessage="No local charge rows"
        />
        {hasText(destinationLocalRemark) ? <div className="quotation-remarks">{destinationLocalRemark}</div> : null}
        <DataTable
          columns={[
            { key: "itemChargeCode", label: "Item Charge" },
            { key: "itemChargeName", label: "Item Charge Name" },
            { key: "currency", label: "Currency" },
            { key: "chargeRate", label: "Charge Rate", numeric: true },
            { key: "unit", label: "Unit" },
            { key: "quantity", label: "Quantity", numeric: true },
            { key: "total", label: "Total", numeric: true, render: (row) => row.total ?? calculateCustomsTotal(row) },
            { key: "remark", label: "Remark", render: (row) => row.remark ?? row.remarks },
          ]}
          rows={destinationCustomsRows}
          emptyMessage="No customs rows"
        />
        <DataTable
          columns={[
            { key: "itemChargeCode", label: "Item Charge" },
            { key: "itemChargeName", label: "Item Charge Name" },
            { key: "fromCity", label: "From City" },
            { key: "fromAddress", label: "From Address" },
            { key: "toCity", label: "To City" },
            { key: "toAddress", label: "To Address" },
            { key: "currency", label: "Currency" },
            { key: "wheels4", label: "4 Wheels Rate", numeric: true },
            { key: "wheels4Quantity", label: "4 Wheels Qty", numeric: true, render: (row) => row.wheels4Quantity ?? row.quantities?.wheels4 },
            { key: "wheels6", label: "6 Wheels Rate", numeric: true },
            { key: "wheels6Quantity", label: "6 Wheels Qty", numeric: true, render: (row) => row.wheels6Quantity ?? row.quantities?.wheels6 },
            { key: "wheels10", label: "10 Wheels Rate", numeric: true },
            { key: "wheels10Quantity", label: "10 Wheels Qty", numeric: true, render: (row) => row.wheels10Quantity ?? row.quantities?.wheels10 },
            { key: "unit", label: "Unit" },
            { key: "total", label: "Total", numeric: true, render: (row) => row.total ?? calculateTransportTotal(row) },
            { key: "remark", label: "Remark", render: (row) => row.remark ?? row.remarks },
          ]}
          rows={destinationTransportRows}
          emptyMessage="No transport rows"
        />
        {(hasText(destinationNotes) || hasText(destinationFhl.amount)) ? (
          <div className="quotation-remarks">
            {hasText(destinationNotes) ? <div>{destinationNotes}</div> : null}
            {hasText(destinationFhl.amount) ? (
              <div>
                FHL/FWB: <span className="font-medium">{destinationFhl.currency} {destinationFhl.amount} {destinationFhl.perText}</span>
              </div>
            ) : null}
          </div>
        ) : null}
      </Section>

      <Section title="Footer" delay={360}>
        <DetailBlock
          title="Footer Details"
          items={[
            { label: "Credit Term (Days)", value: quotation.creditTermDays },
            { label: "Footer Remark", value: quotation.footerRemark || quotation.footerRemarksText },
          ]}
        />
      </Section>

      <Section title="Signature" delay={420}>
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
