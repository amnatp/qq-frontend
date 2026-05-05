import React, { useId } from "react";
import { UOM_OPTIONS } from "../constants/unitOptions";

function normalizeOption(option) {
  if (typeof option === "string") {
    const code = option.trim().toUpperCase();
    return { code, description: code };
  }

  const code = String(option?.code ?? "").trim().toUpperCase();
  const description = String(option?.description ?? code).trim() || code;
  return { code, description };
}

export default function SearchableUnitSelect({
  FieldControl = null,
  value,
  onChange,
  options = UOM_OPTIONS,
  compact = true,
  placeholder = "Search UOM code",
  onBlur,
  ...props
}) {
  const generatedId = useId().replace(/:/g, "");
  const listId = `unit-options-${generatedId}`;
  const Control = FieldControl || "input";
  const controlProps = FieldControl ? { as: "input", compact } : {};
  const normalizedOptions = options
    .map(normalizeOption)
    .filter((option) => option.code);
  const descriptionByCode = new Map(
    normalizedOptions.map((option) => [option.code, option.description]),
  );
  const codes = normalizedOptions.map((option) => option.code);

  const getDescriptionForCode = (code, allowPrefixMatch) => {
    const description = descriptionByCode.get(code);
    if (!description) return "";

    if (
      !allowPrefixMatch &&
      codes.some(
        (optionCode) => optionCode !== code && optionCode.startsWith(code),
      )
    ) {
      return "";
    }

    return description;
  };

  const resolveUnitValue = (
    rawValue,
    { allowPrefixMatch = false, preserveUnknown = false } = {},
  ) => {
    const originalValue = String(rawValue ?? "");
    const code = originalValue.trim().toUpperCase();
    return (
      getDescriptionForCode(code, allowPrefixMatch) ||
      (preserveUnknown ? originalValue : code)
    );
  };

  const handleChange = (event) => {
    event.target.value = resolveUnitValue(event.target.value);
    onChange?.(event);
  };

  const handleBlur = (event) => {
    const nextValue = resolveUnitValue(event.target.value, {
      allowPrefixMatch: true,
      preserveUnknown: true,
    });
    if (nextValue !== event.target.value) {
      event.target.value = nextValue;
      onChange?.(event);
    }
    onBlur?.(event);
  };

  return (
    <>
      <Control
        {...controlProps}
        list={listId}
        value={value ?? ""}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder={placeholder}
        autoComplete="off"
        {...props}
      />
      <datalist id={listId}>
        {normalizedOptions.map((option) => (
          <option
            key={option.code}
            value={option.code}
            label={option.description}
          />
        ))}
      </datalist>
    </>
  );
}
