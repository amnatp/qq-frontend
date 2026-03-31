import React from "react";
import {
  formatScheduleFrequency,
  WEEKDAY_SEQUENCE,
  parseScheduleFrequency,
  toggleWeekday,
  WEEKDAY_OPTIONS,
} from "../utils/scheduleFrequency";

const DEFAULT_COLORS = {
  primary: "#005BAC",
  border: "#D8E2EE",
  surface: "#FFFFFF",
  surfaceAlt: "#EEF5FB",
  text: "#1F2A37",
  muted: "#667085",
};

function buildChipStyle(colors, selected, disabled) {
  return {
    border: `1px solid ${selected ? colors.primary : colors.border}`,
    borderRadius: 999,
    background: selected ? colors.primary : colors.surface,
    color: selected ? "#FFFFFF" : colors.text,
    cursor: disabled ? "not-allowed" : "pointer",
    fontSize: 11,
    fontWeight: 700,
    lineHeight: 1.2,
    minHeight: 28,
    opacity: disabled ? 0.6 : 1,
    padding: "4px 6px",
    transition: "background-color 0.2s ease, color 0.2s ease",
  };
}

function buildTimeInputStyle(colors) {
  return {
    width: "100%",
    minWidth: 0,
    borderRadius: 10,
    border: `1px solid ${colors.border}`,
    background: colors.surface,
    color: colors.text,
    fontSize: 12,
    padding: "6px 8px",
  };
}

function buildGridCellBaseStyle(colors) {
  return {
    border: `1px solid ${colors.border}`,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 28,
    fontSize: 11,
    fontWeight: 700,
    color: colors.text,
    background: colors.surface,
  };
}

export default function ScheduleFrequencyField({
  value,
  onChange,
  colors = DEFAULT_COLORS,
  includeTime = false,
  minWidth = 190,
  maxHeight = 76,
  disabled = false,
  timeInputStyle,
  variant = "chips",
}) {
  const { days, time } = parseScheduleFrequency(value, { includeTime });

  const handleToggle = (day) => {
    if (disabled || typeof onChange !== "function") return;
    const nextDays = toggleWeekday(days, day);
    onChange(formatScheduleFrequency(nextDays, time, { includeTime }));
  };

  const handleTimeChange = (event) => {
    if (disabled || typeof onChange !== "function") return;
    onChange(formatScheduleFrequency(days, event.target.value, { includeTime }));
  };

  return (
    <div
      style={{
        display: "grid",
        gap: 6,
        minWidth,
        maxHeight,
        overflowY: "auto",
        overflowX: "hidden",
        paddingRight: 2,
        alignContent: "start",
      }}
    >
      {variant === "numbered-grid" ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${WEEKDAY_OPTIONS.length}, minmax(0, 1fr))`,
            borderRadius: 10,
            overflow: "hidden",
            border: `1px solid ${colors.border}`,
          }}
        >
          {WEEKDAY_OPTIONS.map((day) => (
            <div
              key={`${day}-label`}
              style={{
                ...buildGridCellBaseStyle(colors),
                background: colors.surface,
                minHeight: 24,
              }}
            >
              {day}
            </div>
          ))}
          {WEEKDAY_OPTIONS.map((day) => (
            <div
              key={`${day}-number`}
              style={{
                ...buildGridCellBaseStyle(colors),
                background: colors.primary,
                color: "#FFFFFF",
                minHeight: 24,
              }}
            >
              {WEEKDAY_SEQUENCE[day]}
            </div>
          ))}
          {WEEKDAY_OPTIONS.map((day) => {
            const selected = days.includes(day);
            return (
              <button
                key={day}
                type="button"
                disabled={disabled}
                aria-pressed={selected}
                onClick={() => handleToggle(day)}
                style={{
                  ...buildGridCellBaseStyle(colors),
                  cursor: disabled ? "not-allowed" : "pointer",
                  minHeight: 32,
                  background: colors.surfaceAlt,
                  opacity: disabled ? 0.6 : 1,
                }}
              >
                <input
                  type="checkbox"
                  checked={selected}
                  readOnly
                  tabIndex={-1}
                  style={{ width: 16, height: 16, pointerEvents: "none" }}
                />
              </button>
            );
          })}
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gap: 4,
            gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
          }}
        >
          {WEEKDAY_OPTIONS.map((day) => {
            const selected = days.includes(day);
            return (
              <button
                key={day}
                type="button"
                disabled={disabled}
                aria-pressed={selected}
                onClick={() => handleToggle(day)}
                style={buildChipStyle(colors, selected, disabled)}
              >
                {day}
              </button>
            );
          })}
        </div>
      )}

      {includeTime ? (
        <input
          type="time"
          value={time}
          disabled={disabled}
          onChange={handleTimeChange}
          style={{
            ...buildTimeInputStyle(colors),
            ...timeInputStyle,
          }}
        />
      ) : null}
    </div>
  );
}
