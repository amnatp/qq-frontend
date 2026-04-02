import { useEffect, useRef, useState } from "react";

const STORAGE_PREFIX = "quotation-form-draft:v1";
const DRAFT_TTL_MS = 24 * 60 * 60 * 1000;
const SAVE_DEBOUNCE_MS = 800;

function getStorage() {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function readDraftEntry(storageKey) {
  const storage = getStorage();
  if (!storage || !storageKey) return null;
  try {
    const raw = storage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") {
      storage.removeItem(storageKey);
      return null;
    }
    if (parsed.expiresAt && Number(parsed.expiresAt) < Date.now()) {
      storage.removeItem(storageKey);
      return null;
    }
    return parsed;
  } catch {
    storage.removeItem(storageKey);
    return null;
  }
}

function writeDraftEntry(storageKey, data) {
  const storage = getStorage();
  if (!storage || !storageKey) return null;
  const now = Date.now();
  const entry = {
    savedAt: now,
    expiresAt: now + DRAFT_TTL_MS,
    data,
  };
  try {
    storage.setItem(storageKey, JSON.stringify(entry));
    return entry;
  } catch {
    return null;
  }
}

export function buildFormDraftKey(formKey, id = "") {
  return `${STORAGE_PREFIX}:${String(formKey || "form").trim()}:${id || "new"}`;
}

export function clearFormDraft(storageKey) {
  const storage = getStorage();
  if (!storage || !storageKey) return;
  storage.removeItem(storageKey);
}

export function useLocalFormDraft({
  storageKey,
  data,
  onRestore,
  enabled = true,
  ready = true,
  restoreEnabled = true,
}) {
  const [draftMeta, setDraftMeta] = useState({
    restoredAt: null,
    savedAt: null,
  });
  const latestDataRef = useRef(data);
  const restoreCallbackRef = useRef(onRestore);
  const restoreAttemptedRef = useRef(false);
  const saveFnRef = useRef(() => {});

  latestDataRef.current = data;

  useEffect(() => {
    restoreCallbackRef.current = onRestore;
  }, [onRestore]);

  useEffect(() => {
    restoreAttemptedRef.current = false;
    setDraftMeta({
      restoredAt: null,
      savedAt: null,
    });
  }, [storageKey]);

  useEffect(() => {
    if (!enabled || !ready || restoreAttemptedRef.current) return;
    restoreAttemptedRef.current = true;
    if (!restoreEnabled) return;
    const entry = readDraftEntry(storageKey);
    if (!entry?.data) return;
    restoreCallbackRef.current?.(entry.data);
    setDraftMeta((prev) => ({
      ...prev,
      restoredAt: entry.savedAt || Date.now(),
      savedAt: entry.savedAt || prev.savedAt,
    }));
  }, [enabled, ready, restoreEnabled, storageKey]);

  useEffect(() => {
    saveFnRef.current = () => {
      if (!enabled || !ready || !restoreAttemptedRef.current) return;
      const entry = writeDraftEntry(storageKey, latestDataRef.current);
      if (!entry) return;
      setDraftMeta((prev) => ({
        ...prev,
        savedAt: entry.savedAt,
      }));
    };
  }, [enabled, ready, storageKey]);

  useEffect(() => {
    if (!enabled || !ready || !restoreAttemptedRef.current) return undefined;
    const timeoutId = window.setTimeout(() => {
      saveFnRef.current();
    }, SAVE_DEBOUNCE_MS);
    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [data, enabled, ready, storageKey]);

  useEffect(() => {
    if (!enabled || !ready || !restoreAttemptedRef.current) return undefined;
    const flushDraft = () => {
      saveFnRef.current();
    };
    window.addEventListener("beforeunload", flushDraft);
    window.addEventListener("pagehide", flushDraft);
    return () => {
      window.removeEventListener("beforeunload", flushDraft);
      window.removeEventListener("pagehide", flushDraft);
    };
  }, [enabled, ready, storageKey]);

  return {
    clearDraft: () => clearFormDraft(storageKey),
    draftMeta,
  };
}
