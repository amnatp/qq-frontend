import React, { createContext, useContext, useId, useState } from "react";

const DEFAULT_FONT_FAMILY = 'Inter, "Segoe UI", Arial, sans-serif';
const MOBILE_BREAKPOINT = 960;
const FieldContext = createContext(null);

export function buildPreviewTitle(value, label) {
  const text =
    value === null || value === undefined
      ? ""
      : typeof value === "string"
        ? value.trim()
        : String(value);
  if (!text) {
    return label ? `${label}: No value entered yet` : "No value entered yet";
  }
  return label ? `${label}: ${text}` : text;
}

export function buildBaseInputStyle(colors, hasError = false, options = {}) {
  const {
    focused = false,
    readOnly = false,
    loading = false,
    compact = false,
    multiline = false,
  } = options;
  return {
    width: "100%",
    padding: compact ? "9px 11px" : multiline ? "12px 14px" : "12px 14px",
    paddingRight: loading ? 40 : compact ? 11 : 14,
    border: `1.5px solid ${hasError ? colors.error : focused ? colors.primary : colors.border}`,
    borderRadius: compact ? 10 : 14,
    fontSize: compact ? 13 : 14,
    fontWeight: 500,
    color: colors.text,
    background: readOnly ? "#F4F8FB" : "#FFFFFF",
    outline: "none",
    boxSizing: "border-box",
    boxShadow: hasError
      ? "0 0 0 4px rgba(217, 45, 32, 0.08)"
      : focused
        ? `0 0 0 4px ${colors.ring}, 0 10px 24px rgba(0, 91, 172, 0.08)`
        : "0 1px 2px rgba(16, 24, 40, 0.04)",
    transition:
      "border-color 0.18s ease, box-shadow 0.18s ease, background 0.18s ease",
  };
}

export function Spinner({ colors, size = 14, color }) {
  const spinnerColor = color || colors.primary;
  return (
    <span
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        border: `2px solid rgba(0, 91, 172, 0.18)`,
        borderTopColor: spinnerColor,
        display: "inline-block",
        animation: "wice-spin 0.8s linear infinite",
        boxSizing: "border-box",
      }}
    />
  );
}

export function FieldLabel({
  colors,
  label,
  required,
  loading,
  hint,
  labelId,
  hintId,
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        marginBottom: 8,
      }}
    >
      <label
        id={labelId}
        style={{
          display: "block",
          color: colors.text,
          fontSize: 13,
          fontWeight: 700,
          letterSpacing: "0.01em",
          marginBottom: 0,
        }}
      >
        {label}
        {required ? " *" : ""}
      </label>
      {loading ? (
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            color: colors.primary,
            fontSize: 11,
            fontWeight: 700,
            whiteSpace: "nowrap",
          }}
        >
          <Spinner colors={colors} size={12} />
          Loading
        </span>
      ) : hint ? (
        <span
          id={hintId}
          style={{
            color: colors.muted,
            fontSize: 11,
            fontWeight: 600,
            whiteSpace: "nowrap",
          }}
        >
          {hint}
        </span>
      ) : null}
    </div>
  );
}

export function FieldControl({
  colors,
  buildInputStyle = buildBaseInputStyle,
  previewTitleBuilder = buildPreviewTitle,
  as = "input",
  value,
  hasError = false,
  loading = false,
  preview,
  style,
  children,
  readOnly = false,
  compact = false,
  ...props
}) {
  const [focused, setFocused] = useState(false);
  const fieldMeta = useContext(FieldContext);
  const Component = as;
  const multiline = as === "textarea";
  const describedBy = [
    props["aria-describedby"],
    fieldMeta?.hintId,
    fieldMeta?.errorId,
  ]
    .filter(Boolean)
    .join(" ");
  const mergedHasError = Boolean(hasError || fieldMeta?.hasError);
  return (
    <div style={{ position: "relative" }}>
      <Component
        {...props}
        id={props.id || fieldMeta?.inputId}
        value={value}
        readOnly={readOnly}
        aria-invalid={mergedHasError || undefined}
        aria-labelledby={props["aria-labelledby"] || fieldMeta?.labelId}
        aria-describedby={describedBy || undefined}
        title={previewTitleBuilder(
          preview ?? value,
          props["aria-label"] || props.placeholder || fieldMeta?.label,
        )}
        onFocus={(event) => {
          setFocused(true);
          props.onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          props.onBlur?.(event);
        }}
        style={{
          ...buildInputStyle(colors, mergedHasError, {
            focused,
            readOnly,
            loading,
            compact,
            multiline,
          }),
          ...style,
        }}
      >
        {children}
      </Component>
      {loading ? (
        <span
          style={{
            position: "absolute",
            right: 12,
            top: multiline ? 12 : "50%",
            transform: multiline ? "none" : "translateY(-50%)",
            pointerEvents: "none",
          }}
        >
          <Spinner colors={colors} size={14} />
        </span>
      ) : null}
    </div>
  );
}

export function FieldShell({
  colors,
  label,
  required,
  error,
  loading,
  hint,
  children,
  style,
}) {
  const fieldId = useId();
  const labelId = `${fieldId}-label`;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;

  return (
    <FieldContext.Provider
      value={{
        inputId: fieldId,
        label,
        labelId,
        hintId,
        errorId,
        hasError: Boolean(error),
      }}
    >
      <div
        style={{
          padding: "14px 14px 16px",
          borderRadius: 16,
          border: `1px solid ${error ? "rgba(217, 45, 32, 0.22)" : "rgba(0, 91, 172, 0.08)"}`,
          background: error ? "#FFF7F7" : "rgb(238, 245, 251)",
          boxShadow: error
            ? "0 8px 20px rgba(217, 45, 32, 0.06)"
            : "0 6px 18px rgba(0, 61, 112, 0.04)",
          ...style,
        }}
      >
        <FieldLabel
          colors={colors}
          label={label}
          required={required}
          loading={loading}
          hint={hint}
          labelId={labelId}
          hintId={hintId}
        />
        {children}
        {error ? (
          <div
            id={errorId}
            style={{ marginTop: 6, color: colors.error, fontSize: 12 }}
          >
            {error}
          </div>
        ) : null}
      </div>
    </FieldContext.Provider>
  );
}

export function SectionCard({
  colors,
  title,
  subtitle,
  children,
  headerBackground,
  titleFontSize = 22,
  marginBottom = 28,
  hideBody = false,
  hideHeader = false,
  bodyPadding = 24,
  headerPadding = "18px 24px",
  id,
}) {
  return (
    <section
      id={id}
      style={{
        background: "#FFFFFF",
        border: `1px solid ${colors.border}`,
        borderRadius: 20,
        marginBottom,
        boxShadow: "0 18px 40px rgba(0, 61, 112, 0.08)",
        overflow: "hidden",
        scrollMarginTop: 136,
      }}
    >
      {!hideHeader ? (
        <div
          style={{
            padding: headerPadding,
            background: headerBackground || colors.primaryDark,
            borderBottom:
              subtitle || hideBody ? "none" : `1px solid ${colors.border}`,
            textAlign: "center",
          }}
        >
          <h3
            style={{
              margin: 0,
              color: "#FFFFFF",
              fontSize: titleFontSize,
              fontWeight: 800,
              letterSpacing: "0.01em",
            }}
          >
            {title}
          </h3>
        </div>
      ) : null}
      {subtitle ? (
        <div
          style={{
            padding: "14px 24px",
            background: colors.surfaceAlt || "rgb(238, 245, 251)",
            borderBottom: `1px solid ${colors.border}`,
            textAlign: "left",
          }}
        >
          <p
            style={{
              margin: 0,
              color: colors.primaryDark,
              fontSize: 14,
              lineHeight: 1.6,
              maxWidth: 980,
              fontWeight: 600,
            }}
          >
            {subtitle}
          </p>
        </div>
      ) : null}
      {!hideBody ? <div style={{ padding: bodyPadding }}>{children}</div> : null}
    </section>
  );
}

export function SubsectionCard({
  colors,
  title,
  description,
  children,
  columns,
}) {
  return (
    <div
      style={{
        border: `1px solid ${colors.border}`,
        borderRadius: 18,
        background: "#FFFFFF",
        overflow: "hidden",
        boxShadow: "0 8px 24px rgba(0, 61, 112, 0.05)",
      }}
    >
      <div
        style={{
          padding: "14px 18px",
          background: colors.surfaceAlt || "rgb(238, 245, 251)",
          borderBottom: `1px solid ${colors.border}`,
          textAlign: "left",
        }}
      >
        <div
          style={{
            color: colors.primaryDark,
            fontWeight: 800,
            fontSize: 15,
          }}
        >
          {title}
        </div>
        {description ? (
          <div
            style={{
              marginTop: 4,
              color: colors.muted,
              fontSize: 12,
              lineHeight: 1.5,
            }}
          >
            {description}
          </div>
        ) : null}
      </div>
      <div
        data-stack-grid="true"
        style={{
          padding: 18,
          display: "grid",
          gridTemplateColumns: columns || "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 16,
        }}
      >
        {children}
      </div>
    </div>
  );
}

export function SummaryBox({
  colors,
  label,
  totals,
  localTotals,
  totalTotals,
  formatTotals,
}) {
  const isDualSummary = Boolean(localTotals || totalTotals);
  const formatter = formatTotals || ((value) => String(value ?? "-"));

  return (
    <div
      style={{
        marginTop: 18,
        border: `1px solid ${colors.border}`,
        borderRadius: 12,
        overflow: "hidden",
        background: "#FFFFFF",
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: isDualSummary ? "1.8fr 1fr 1fr" : "1.8fr 1fr",
          background: colors.surfaceAlt || "rgb(238, 245, 251)",
          fontWeight: 700,
          fontSize: 13,
          color: colors.primaryDark,
        }}
      >
        <div style={{ padding: "10px 14px" }} />
        {isDualSummary ? (
          <>
            <div
              style={{
                padding: "10px 14px",
                borderLeft: `1px solid ${colors.border}`,
              }}
            >
              Local Price
            </div>
            <div
              style={{
                padding: "10px 14px",
                borderLeft: `1px solid ${colors.border}`,
              }}
            >
              Total Price
            </div>
          </>
        ) : (
          <div
            style={{
              padding: "10px 14px",
              borderLeft: `1px solid ${colors.border}`,
            }}
          >
            Total Price
          </div>
        )}
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: isDualSummary ? "1.8fr 1fr 1fr" : "1.8fr 1fr",
          fontSize: 14,
          color: colors.text,
        }}
      >
        <div style={{ padding: "12px 14px", fontWeight: 700 }}>{label}</div>
        {isDualSummary ? (
          <>
            <div
              style={{
                padding: "12px 14px",
                borderLeft: `1px solid ${colors.border}`,
              }}
            >
              {formatter(localTotals)}
            </div>
            <div
              style={{
                padding: "12px 14px",
                borderLeft: `1px solid ${colors.border}`,
              }}
            >
              {formatter(totalTotals)}
            </div>
          </>
        ) : (
          <div
            style={{
              padding: "12px 14px",
              borderLeft: `1px solid ${colors.border}`,
            }}
          >
            {formatter(totals)}
          </div>
        )}
      </div>
    </div>
  );
}

export function ActionButton({
  colors,
  children,
  onClick,
  variant = "primary",
  disabled = false,
  type = "button",
  style,
  ...props
}) {
  const palette =
    variant === "danger"
      ? { bg: "#FFF1F3", color: colors.error, border: "#FECACA" }
      : variant === "ghost"
        ? { bg: "#FFFFFF", color: colors.primary, border: colors.border }
        : { bg: colors.primary, color: "#FFFFFF", border: colors.primary };

  return (
    <button
      {...props}
      type={type}
      disabled={disabled}
      onClick={onClick}
      style={{
        padding: "10px 14px",
        borderRadius: 10,
        border: `1px solid ${palette.border}`,
        background: disabled ? "#EAECF0" : palette.bg,
        color: disabled ? "#98A2B3" : palette.color,
        fontWeight: 700,
        cursor: disabled ? "not-allowed" : "pointer",
        transition: "transform 0.16s ease, box-shadow 0.16s ease",
        ...style,
      }}
    >
      {children}
    </button>
  );
}

export function TableCard({
  colors,
  title,
  onAddRow,
  children,
  footer,
  subtitle,
}) {
  return (
    <div
      style={{
        border: `1px solid ${colors.border}`,
        borderRadius: 20,
        background: "#FFFFFF",
        overflow: "hidden",
        boxShadow: "0 10px 28px rgba(0, 61, 112, 0.06)",
      }}
    >
      <div
        style={{
          padding: "16px 18px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 16,
          background: colors.surfaceAlt || "rgb(238, 245, 251)",
          borderBottom: `1px solid ${colors.border}`,
        }}
      >
        <div>
          <div
            style={{
              color: colors.primaryDark,
              fontWeight: 800,
              fontSize: 16,
            }}
          >
            {title}
          </div>
          {subtitle ? (
            <div
              style={{
                marginTop: 4,
                fontSize: 12,
                color: colors.muted,
                lineHeight: 1.5,
              }}
            >
              {subtitle}
            </div>
          ) : null}
        </div>
        {onAddRow ? (
          <ActionButton colors={colors} variant="ghost" onClick={onAddRow}>
            Add Row
          </ActionButton>
        ) : null}
      </div>
      <div style={{ padding: 18 }}>{children}</div>
      {footer ? <div style={{ padding: "0 18px 18px" }}>{footer}</div> : null}
    </div>
  );
}

export function TableWrap({
  colors,
  minWidth = 1000,
  children,
  hint = "Scroll to view all columns on smaller screens.",
  style,
  tableStyle,
}) {
  return (
    <div data-table-wrap="true" style={{ display: "grid", gap: 8, ...style }}>
      <div
        data-table-hint="true"
        style={{
          display: "none",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          color: colors.muted,
          fontSize: 12,
          fontWeight: 600,
        }}
      >
        <span>{hint}</span>
      </div>
      <div
        style={{
          overflowX: "auto",
          border: `1px solid ${colors.border}`,
          borderRadius: 16,
          background: "#FFFFFF",
          boxShadow: "0 8px 24px rgba(0, 61, 112, 0.04)",
        }}
      >
        <table
          style={{
            minWidth,
            width: "100%",
            borderCollapse: "collapse",
            ...tableStyle,
          }}
        >
          {children}
        </table>
      </div>
    </div>
  );
}

export function getTableHeaderCellStyle(colors) {
  return {
    padding: "12px 10px",
    textAlign: "left",
    color: colors.primaryDark,
    background: colors.surfaceAlt || "rgb(238, 245, 251)",
    fontSize: 12,
    fontWeight: 700,
    borderBottom: `1px solid ${colors.border}`,
    whiteSpace: "nowrap",
  };
}

export function getTableCellStyle(colors) {
  return {
    padding: 8,
    borderBottom: `1px solid ${colors.border}`,
    verticalAlign: "top",
    background: "#FFFFFF",
  };
}

export function QuotationPageShell({
  colors,
  title,
  subtitle,
  children,
  maxWidth = 1500,
  fontFamily = DEFAULT_FONT_FAMILY,
  sections = [],
}) {
  const navigateToSection = (sectionId) => {
    if (typeof document === "undefined") return;
    const element = document.getElementById(sectionId);
    element?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div
      className="quotation-page-shell"
      style={{
        minHeight: "100vh",
        background: "linear-gradient(180deg, #F8FBFF 0%, #EEF5FB 100%)",
        fontFamily,
        padding: "24px 16px 56px",
      }}
    >
      <style>{`
        @keyframes wice-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .quotation-page-shell table thead tr {
          background: ${colors.surfaceAlt || "rgb(238, 245, 251)"} !important;
          color: ${colors.primaryDark} !important;
        }

        .quotation-page-shell table thead th {
          background: ${colors.surfaceAlt || "rgb(238, 245, 251)"} !important;
          color: ${colors.primaryDark} !important;
          font-weight: 700 !important;
          text-transform: none !important;
          letter-spacing: 0.01em !important;
        }

        .quotation-page-shell table tbody tr:nth-child(even) {
          background: #FBFDFF;
        }

        @media (max-width: ${MOBILE_BREAKPOINT}px) {
          .quotation-page-shell {
            padding: 18px 12px 48px !important;
          }

          .quotation-page-shell [data-stack-grid="true"] {
            grid-template-columns: 1fr !important;
          }

          .quotation-page-shell [data-table-hint="true"] {
            display: flex !important;
          }

          .quotation-page-shell .quotation-nav {
            position: static !important;
          }

          .quotation-page-shell .quotation-nav button {
            flex: 1 1 calc(50% - 8px);
          }
        }
      `}</style>
      <div style={{ maxWidth, margin: "0 auto" }}>
        <div style={{ marginBottom: 24 }}>
          <h1
            style={{
              margin: 0,
              color: colors.primaryDark,
              fontSize: 30,
              fontWeight: 800,
              lineHeight: 1.1,
            }}
          >
            {title}
          </h1>
          {subtitle ? (
            <p
              style={{
                margin: "10px 0 0",
                color: colors.muted,
                fontSize: 15,
                lineHeight: 1.6,
                maxWidth: 960,
                fontWeight: 500,
              }}
            >
              {subtitle}
            </p>
          ) : null}
        </div>

        {sections.length ? (
          <div
            className="quotation-nav"
            style={{
              position: "sticky",
              top: 12,
              zIndex: 20,
              marginBottom: 24,
            }}
          >
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 10,
                padding: 12,
                border: `1px solid ${colors.border}`,
                borderRadius: 16,
                background: "rgba(255, 255, 255, 0.92)",
                backdropFilter: "blur(10px)",
                boxShadow: "0 10px 28px rgba(0, 61, 112, 0.06)",
              }}
            >
              {sections.map((section) => (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => navigateToSection(section.id)}
                  style={{
                    padding: "9px 12px",
                    borderRadius: 999,
                    border: `1px solid ${colors.border}`,
                    background: "#FFFFFF",
                    color: colors.primaryDark,
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {section.label}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {children}
      </div>
    </div>
  );
}
