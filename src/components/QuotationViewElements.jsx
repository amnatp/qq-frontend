import React from "react";

export function QuotationHeader({
  title,
  quotationNo,
  status,
  subtitle,
  meta = [],
  onDownload,
  downloadLabel = "Download Excel",
}) {
  const renderValue = (value) => {
    if (value === undefined || value === null || value === "") return "-";
    return value;
  };
  return (
    <div className="quotation-header">
      <div>
        <div className="quotation-kicker">{title}</div>
        <h1 className="quotation-title">{quotationNo || "Quotation"}</h1>
        {subtitle ? <div className="quotation-subtitle">{subtitle}</div> : null}
        {meta.length ? (
          <div className="quotation-meta">
            {meta.map((item) => (
              <div key={item.label} className="quotation-meta-item">
                <span className="quotation-meta-label">{item.label}</span>
                <span className="quotation-meta-value">{renderValue(item.value)}</span>
              </div>
            ))}
          </div>
        ) : null}
      </div>
      <div className="quotation-actions">
        {status ? (
          <span className="quotation-status" data-status={status}>
            {status}
          </span>
        ) : null}
        {onDownload ? (
          <button className="quotation-btn quotation-btn-primary" onClick={onDownload}>
            {downloadLabel}
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function Section({ title, children, subtitle, delay = 0 }) {
  return (
    <section className="quotation-section" style={{ "--delay": `${delay}ms` }}>
      <div className="quotation-section-header">
        <h3 className="quotation-section-title">{title}</h3>
        {subtitle ? <p className="quotation-section-subtitle">{subtitle}</p> : null}
      </div>
      {children}
    </section>
  );
}

export function InfoGrid({ items }) {
  const renderValue = (value) => {
    if (value === undefined || value === null || value === "") return "-";
    return value;
  };
  return (
    <div className="quotation-info-grid">
      {items.map((item) => (
        <div key={item.label} className="quotation-info-item">
          <div className="quotation-info-label">{item.label}</div>
          <div className="quotation-info-value">{renderValue(item.value)}</div>
        </div>
      ))}
    </div>
  );
}

export function DataTable({ columns, rows, emptyMessage = "No rows" }) {
  const renderValue = (value) => {
    if (value === undefined || value === null || value === "") return "-";
    return value;
  };
  return (
    <div className="quotation-table-wrap">
      <div className="quotation-table-scroll">
        <table className="quotation-table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key}>{col.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="quotation-empty">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => (
                <tr key={idx}>
                  {columns.map((col) => {
                    const value = col.render ? col.render(row) : row[col.key];
                    const isNumeric = col.numeric;
                    return (
                      <td key={col.key} className={isNumeric ? "numeric" : ""}>
                        {renderValue(value)}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
