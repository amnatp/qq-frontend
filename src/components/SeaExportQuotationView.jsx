import React from "react";
import { DataTable, InfoGrid, QuotationHeader, Section } from "./QuotationViewElements";

export default function SeaExportQuotationView({ quotation, onDownload }) {
  if (!quotation) return null;
  const header = quotation.header || {};
  const ocean = quotation.oceanFreight || {};
  const local = quotation.localCharge || {};
  const customs = quotation.customsClearance || {};
  const transport = quotation.transportCharge || {};
  const others = quotation.othersCharge || {};

  const rateCell = (key) => (row) => row.rates?.[key] ?? "";

  return (
    <div className="quotation-sheet">
      <QuotationHeader
        title="Sea Export Quotation"
        quotationNo={header.quotationNo || quotation.quotationNo}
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
            { label: "Quotation No", value: header.quotationNo || quotation.quotationNo },
            { label: "Revision No.", value: header.subQuotationNo },
            { label: "Status", value: header.quotationStatus },
            { label: "Incoterm", value: header.incoterm },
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

      <Section title="Ocean Freight Charge" delay={120}>
        <DataTable
          columns={[
            { key: "originPortCode", label: "Origin Code" },
            { key: "originPortName", label: "Origin Name" },
            { key: "destinationPortCode", label: "Dest Code" },
            { key: "destinationPortName", label: "Dest Name" },
            { key: "via", label: "Via" },
            { key: "finalDestination", label: "Final Destination" },
            { key: "currency", label: "Currency" },
            { key: "rate20", label: "20'", render: rateCell("20"), numeric: true },
            { key: "rate40", label: "40'", render: rateCell("40"), numeric: true },
            { key: "rate45", label: "45'", render: rateCell("45"), numeric: true },
            { key: "rateLCL", label: "LCL", render: rateCell("LCL"), numeric: true },
            { key: "containerType", label: "Container Type" },
            { key: "shippingLine", label: "Shipping Line" },
            { key: "transitTime", label: "Transit Time" },
            { key: "freetimeDEM", label: "Free DEM" },
            { key: "freetimeDET", label: "Free DET" },
            { key: "effectiveRateDate", label: "Effective" },
            { key: "validityRateDate", label: "Valid" },
            { key: "inquiryNo", label: "Inquiry No" },
          ]}
          rows={ocean.rows || []}
        />
        {ocean.remarks ? (
          <div className="quotation-remarks">
            Remarks: <span className="font-medium">{ocean.remarks}</span>
          </div>
        ) : null}
      </Section>

      <Section title="Local Charge" delay={180}>
        <DataTable
          columns={[
            { key: "code", label: "Code" },
            { key: "name", label: "Name" },
            { key: "currency", label: "Currency" },
            { key: "rate20", label: "20'", render: rateCell("20"), numeric: true },
            { key: "rate40", label: "40'", render: rateCell("40"), numeric: true },
            { key: "rate45", label: "45'", render: rateCell("45"), numeric: true },
            { key: "rateLCL", label: "LCL", render: rateCell("LCL"), numeric: true },
            { key: "containerType", label: "Container Type" },
            { key: "unit", label: "Unit" },
            { key: "remarks", label: "Remarks" },
          ]}
          rows={local.rows || []}
        />
        {local.remarks ? (
          <div className="quotation-remarks">
            Remarks: <span className="font-medium">{local.remarks}</span>
          </div>
        ) : null}
      </Section>

      <Section title="Customs Clearance" delay={240}>
        <DataTable
          columns={[
            { key: "code", label: "Code" },
            { key: "name", label: "Name" },
            { key: "currency", label: "Currency" },
            { key: "rate20", label: "20'", render: rateCell("20"), numeric: true },
            { key: "rate40", label: "40'", render: rateCell("40"), numeric: true },
            { key: "rate45", label: "45'", render: rateCell("45"), numeric: true },
            { key: "rateLCL", label: "LCL", render: rateCell("LCL"), numeric: true },
            { key: "containerType", label: "Container Type" },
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
            { key: "originCity", label: "Origin City" },
            { key: "pickupAddress", label: "Pickup Address" },
            { key: "destinationCity", label: "Dest City" },
            { key: "deliveryAddress", label: "Delivery Address" },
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
        {transport.notes ? (
          <div className="quotation-remarks">
            Notes: <span className="font-medium">{transport.notes}</span>
          </div>
        ) : null}
      </Section>

      <Section title="Others Charge" delay={360}>
        <DataTable
          columns={[
            { key: "code", label: "Code" },
            { key: "name", label: "Name" },
            { key: "currency", label: "Currency" },
            { key: "rate20", label: "20'", render: rateCell("20"), numeric: true },
            { key: "rate40", label: "40'", render: rateCell("40"), numeric: true },
            { key: "rate45", label: "45'", render: rateCell("45"), numeric: true },
            { key: "rateLCL", label: "LCL", render: rateCell("LCL"), numeric: true },
            { key: "containerType", label: "Container Type" },
            { key: "unit", label: "Unit" },
            { key: "remarks", label: "Remarks" },
          ]}
          rows={others.rows || []}
        />
      </Section>

      <Section title="Footer" delay={420}>
        <InfoGrid
          items={[
            { label: "Credit Term (Days)", value: quotation.creditTermDays },
            { label: "Proposed By", value: quotation.signatureProposed?.name },
            { label: "Approved By", value: quotation.signatureApproved?.name },
          ]}
        />
        {quotation.footerRemark ? (
          <div className="quotation-remarks">
            Footer Remark: <span className="font-medium">{quotation.footerRemark}</span>
          </div>
        ) : null}
      </Section>
    </div>
  );
}
