export const WEEKDAY_OPTIONS = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
];

const WEEKDAY_INDEX = WEEKDAY_OPTIONS.reduce((lookup, day, index) => {
  lookup[day.toLowerCase()] = index;
  return lookup;
}, {});

export const WEEKDAY_SEQUENCE = WEEKDAY_OPTIONS.reduce((lookup, day, index) => {
  lookup[day] = String(index + 1);
  return lookup;
}, {});

const JS_DAY_TO_WEEKDAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const LEGACY_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}(?:[T\s].*)?$/;
const COMPACT_TIME_PATTERN = /^(\d{1,2})(?::?(\d{2}))?\s*(am|pm)?$/i;
const FLEX_TIME_PATTERN = /(\d{1,2})[:.](\d{2})\s*(am|pm)?/i;

function normalizeWeekday(day) {
  const normalized = String(day || "").trim().slice(0, 3).toLowerCase();
  const match = WEEKDAY_OPTIONS.find(
    (option) => option.toLowerCase() === normalized,
  );
  return match || "";
}

function toTimeString(hours, minutes) {
  const normalizedHours = Math.min(Math.max(Number(hours) || 0, 0), 23);
  const normalizedMinutes = Math.min(Math.max(Number(minutes) || 0, 0), 59);
  return `${normalizedHours.toString().padStart(2, "0")}:${normalizedMinutes
    .toString()
    .padStart(2, "0")}`;
}

export function normalizeFrequencyTime(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";

  const compactMatch = raw.match(COMPACT_TIME_PATTERN);
  if (compactMatch) {
    let hours = Number(compactMatch[1]);
    const minutes = Number(compactMatch[2] || "0");
    const period = String(compactMatch[3] || "").toLowerCase();

    if (period === "pm" && hours < 12) hours += 12;
    if (period === "am" && hours === 12) hours = 0;

    if (hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59) {
      return toTimeString(hours, minutes);
    }
  }

  const flexMatch = raw.match(FLEX_TIME_PATTERN);
  if (!flexMatch) return "";

  let hours = Number(flexMatch[1]);
  const minutes = Number(flexMatch[2]);
  const period = String(flexMatch[3] || "").toLowerCase();

  if (period === "pm" && hours < 12) hours += 12;
  if (period === "am" && hours === 12) hours = 0;

  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
    return "";
  }

  return toTimeString(hours, minutes);
}

function extractWeekdays(value) {
  const raw = String(value || "");
  return WEEKDAY_OPTIONS.filter((day) =>
    new RegExp(`\\b${day}(?:day)?\\b`, "i").test(raw),
  );
}

function resolveLegacyDateWeekday(value) {
  const raw = String(value || "").trim();
  if (!LEGACY_DATE_PATTERN.test(raw)) return "";
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return "";
  return JS_DAY_TO_WEEKDAY[parsed.getDay()] || "";
}

export function sortWeekdays(days = []) {
  return [...new Set(days.map(normalizeWeekday).filter(Boolean))].sort(
    (left, right) =>
      (WEEKDAY_INDEX[left.toLowerCase()] ?? 99) -
      (WEEKDAY_INDEX[right.toLowerCase()] ?? 99),
  );
}

export function toggleWeekday(days = [], day) {
  const normalizedDay = normalizeWeekday(day);
  if (!normalizedDay) return sortWeekdays(days);
  return days.includes(normalizedDay)
    ? sortWeekdays(days.filter((item) => item !== normalizedDay))
    : sortWeekdays([...days, normalizedDay]);
}

export function parseScheduleFrequency(value, options = {}) {
  const { includeTime = false } = options;
  const raw = String(value || "").trim();
  if (!raw) {
    return { days: [], time: "" };
  }

  let daySource = raw;
  let time = "";

  if (includeTime) {
    const pipeParts = raw.split("|");
    if (pipeParts.length > 1) {
      daySource = pipeParts[0].trim();
      time = normalizeFrequencyTime(pipeParts.slice(1).join(" ").trim());
    } else {
      const timeMatch = raw.match(FLEX_TIME_PATTERN);
      if (timeMatch?.index !== undefined) {
        const normalizedTime = normalizeFrequencyTime(timeMatch[0]);
        if (normalizedTime) {
          time = normalizedTime;
          daySource = raw
            .slice(0, timeMatch.index)
            .replace(/[@-]\s*$/, "")
            .trim();
        }
      }
    }
  }

  let days = sortWeekdays(extractWeekdays(daySource));
  if (!days.length) {
    const legacyWeekday = resolveLegacyDateWeekday(daySource || raw);
    if (legacyWeekday) {
      days = [legacyWeekday];
    }
  }

  return {
    days,
    time: includeTime ? time : "",
  };
}

export function formatScheduleFrequency(days = [], time = "", options = {}) {
  const { includeTime = false } = options;
  const normalizedDays = sortWeekdays(days);
  const dayText = normalizedDays.join(", ");
  if (!includeTime) return dayText;

  const normalizedTime = normalizeFrequencyTime(time);
  if (dayText && normalizedTime) return `${dayText} | ${normalizedTime}`;
  return dayText || normalizedTime;
}

export function normalizeScheduleFrequencyValue(value, options = {}) {
  const raw = String(value || "").trim();
  if (!raw) return "";

  const parsed = parseScheduleFrequency(raw, options);
  if (!parsed.days.length && !parsed.time) {
    return raw;
  }

  return formatScheduleFrequency(parsed.days, parsed.time, options);
}

export function formatScheduleFrequencyNumbers(value, options = {}) {
  const parsed = parseScheduleFrequency(value, options);
  return parsed.days
    .map((day) => WEEKDAY_SEQUENCE[day] || "")
    .filter(Boolean)
    .join(", ");
}
