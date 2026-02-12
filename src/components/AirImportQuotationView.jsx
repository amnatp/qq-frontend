import React from "react";
import { DataTable, InfoGrid, QuotationHeader, Section } from "./QuotationViewElements";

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
    <div className="quotation-sheet">
      <QuotationHeader
        title="Air Import Quotation"
        quotationNo={header.quotationNo}
        status={header.quotationStatus}
        subtitle={header.customerName ? `Customer: ${header.customerName}` : ""}
        meta={[
          { label: "Effective", value: header.quotationEffective },
          { label: "Valid", value: header.quotationValid },
          { label: "Shipment", value: header.shipmentType },
        ]}
        onDownload={onDownload}
      />

      <Section title="Quotation Details" delay={60}>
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

      <Section title="Air Freight Charge" delay={120}>
        <DataTable
          columns={[
            { key: "originAirportCode", label: "Origin Code" },
            { key: "originAirportName", label: "Origin Name" },
            { key: "destinationAirportCode", label: "Dest Code" },
            { key: "destinationAirportName", label: "Dest Name" },
            { key: "transfer", label: "Transit" },
            { key: "placeOfReceive", label: "Place of Receive" },
            { key: "currency", label: "Currency" },
            { key: "min", label: "Min", numeric: true },
            { key: "rateMinus45Kg", label: "-45", numeric: true },
            { key: "ratePlus45Kg", label: "+45", numeric: true },
            { key: "ratePlus100Kg", label: "+100", numeric: true },
            { key: "ratePlus300Kg", label: "+300", numeric: true },
            { key: "ratePlus500Kg", label: "+500", numeric: true },
            { key: "ratePlus1000Kg", label: "+1000", numeric: true },
            { key: "ssc", label: "SSC/KG", numeric: true },
            { key: "fsc", label: "FSC/KG", numeric: true },
            { key: "airline", label: "Airline" },
            { key: "frequency", label: "Frequency" },
            { key: "effectiveRate", label: "Effective" },
            { key: "validityRate", label: "Valid" },
            { key: "inquiryNo", label: "Inquiry No" },
          ]}
          rows={airFreight.rows || []}
        />
        {remarks ? (
          <div className="quotation-remarks">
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

      <Section title="Local Charge" delay={180}>
        <DataTable
          columns={[
            { key: "code", label: "Code" },
            { key: "name", label: "Name" },
            { key: "currency", label: "Currency" },
            { key: "minimum", label: "Minimum", numeric: true },
            { key: "overMinimum", label: "Over Minimum", numeric: true },
            { key: "unit", label: "Unit" },
            { key: "remarks", label: "Remarks" },
          ]}
          rows={local.rows || []}
        />
      </Section>

      <Section title="Customs Clearance" delay={240}>
        <DataTable
          columns={[
            { key: "code", label: "Code" },
            { key: "name", label: "Name" },
            { key: "currency", label: "Currency" },
            { key: "chargeRate", label: "Charge Rate", numeric: true },
            { key: "unit", label: "Unit" },
            { key: "remarks", label: "Remarks" },
          ]}
          rows={customs.rows || []}
        />
      </Section>

      <Section title="Transport Charge" delay={300}>
        <DataTable
          columns={[
            { key: "code", label: "Code" },
            { key: "name", label: "Name" },
            { key: "currency", label: "Currency" },
            { key: "wheels4", label: "4W", numeric: true },
            { key: "wheels6", label: "6W", numeric: true },
            { key: "wheels10", label: "10W", numeric: true },
            { key: "trailer20", label: "Trailer 20", numeric: true },
            { key: "trailer40", label: "Trailer 40", numeric: true },
            { key: "containerType", label: "Container Type" },
            { key: "unit", label: "Unit" },
            { key: "remarks", label: "Remarks" },
          ]}
          rows={transport.rows || []}
        />
      </Section>

      <Section title="Others Charge" delay={360}>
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

      <Section title="Signatures" delay={420}>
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
