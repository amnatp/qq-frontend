import { useEffect, useState } from "react";

import { getRateRunnerContacts, getRateRunnerCustomers } from "../api";
import { getToken } from "../auth";

function normalizeCustomerName(value) {
  return String(value || "").trim().toLowerCase();
}

function findCustomerByName(list, name) {
  const target = normalizeCustomerName(name);
  if (!target) return null;
  return (
    list.find(
      (customer) => normalizeCustomerName(customer?.cus_name) === target,
    ) || null
  );
}

function normalizeContactName(value) {
  return String(value || "").trim().toLowerCase();
}

function findContactByName(list, name) {
  const target = normalizeContactName(name);
  if (!target) return null;
  return (
    list.find(
      (contact) => normalizeContactName(contact?.ct_name) === target,
    ) || null
  );
}

function extractCustomers(data) {
  const list = Array.isArray(data)
    ? data
    : Array.isArray(data?.data)
      ? data.data
      : Array.isArray(data?.customers)
        ? data.customers
        : [];
  return list
    .filter(Boolean)
    .slice()
    .sort((a, b) =>
      String(a?.cus_name || "").localeCompare(String(b?.cus_name || "")),
    );
}

function extractContacts(data) {
  const list = Array.isArray(data)
    ? data
    : Array.isArray(data?.data)
      ? data.data
      : Array.isArray(data?.contacts)
        ? data.contacts
        : [];
  return list
    .filter(Boolean)
    .slice()
    .sort((a, b) =>
      String(a?.ct_name || "").localeCompare(String(b?.ct_name || "")),
    );
}

export function useRateRunnerHeader({ header, setHeader }) {
  const [rrCustomersLoading, setRrCustomersLoading] = useState(true);
  const [rrContactsLoading, setRrContactsLoading] = useState(false);
  const [rrCustomers, setRrCustomers] = useState([]);
  const [rrContacts, setRrContacts] = useState([]);

  useEffect(() => {
    let cancelled = false;

    const loadCustomers = async () => {
      setRrCustomersLoading(true);
      try {
        const token = getToken();
        const data = await getRateRunnerCustomers(token);
        if (!cancelled) {
          setRrCustomers(extractCustomers(data));
        }
      } catch {
        if (!cancelled) {
          setRrCustomers([]);
        }
      } finally {
        if (!cancelled) {
          setRrCustomersLoading(false);
        }
      }
    };

    void loadCustomers();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const referId = header.consignedShipmentById;

    if (!referId) {
      setRrContacts([]);
      setRrContactsLoading(false);
      return undefined;
    }

    const loadContacts = async () => {
      setRrContactsLoading(true);
      try {
        const token = getToken();
        const data = await getRateRunnerContacts(referId, token);
        if (!cancelled) {
          setRrContacts(extractContacts(data));
        }
      } catch {
        if (!cancelled) {
          setRrContacts([]);
        }
      } finally {
        if (!cancelled) {
          setRrContactsLoading(false);
        }
      }
    };

    void loadContacts();
    return () => {
      cancelled = true;
    };
  }, [header.consignedShipmentById]);

  useEffect(() => {
    if (!rrCustomers.length) return;

    setHeader((prev) => {
      let changed = false;
      const next = { ...prev };

      if (!prev.consignedShipmentById && prev.consignedShipmentBy) {
        const match = findCustomerByName(rrCustomers, prev.consignedShipmentBy);
        if (match) {
          next.consignedShipmentById = String(match.cus_id ?? "");
          next.verticalConsigned =
            next.verticalConsigned || String(match.cus_industry || "");
          next.customerName = next.customerName || String(match.cus_name || "");
          next.verticalCustomer =
            next.verticalCustomer || String(match.cus_industry || "");
          changed = true;
        }
      }

      if (!prev.actualCustomerId && prev.actualCustomer) {
        const match = findCustomerByName(rrCustomers, prev.actualCustomer);
        if (match) {
          next.actualCustomerId = String(match.cus_id ?? "");
          next.verticalActual =
            next.verticalActual || String(match.cus_industry || "");
          changed = true;
        }
      }

      return changed ? next : prev;
    });
  }, [rrCustomers, setHeader]);

  useEffect(() => {
    if (!rrContacts.length || !header.attentionName) return;

    const match = findContactByName(rrContacts, header.attentionName);
    if (!match) return;

    const nextPhone = String(match.ct_mobile || match.ct_phone || "");
    const nextOffice = String(match.ct_phone || "");

    setHeader((prev) => {
      let changed = false;
      const next = { ...prev };

      if (!prev.phoneNumber && nextPhone) {
        next.phoneNumber = nextPhone;
        changed = true;
      }
      if (!prev.officeNumber && nextOffice) {
        next.officeNumber = nextOffice;
        changed = true;
      }

      return changed ? next : prev;
    });
  }, [header.attentionName, rrContacts, setHeader]);

  function handleConsignedCustomerChange(value) {
    const customer = findCustomerByName(rrCustomers, value);
    const industry = customer?.cus_industry || "";

    setHeader((prev) => ({
      ...prev,
      consignedShipmentBy: value,
      consignedShipmentById: customer ? String(customer.cus_id ?? "") : "",
      customerName: value,
      verticalConsigned: industry,
      verticalCustomer: industry,
    }));
  }

  function handleActualCustomerChange(value) {
    const customer = findCustomerByName(rrCustomers, value);

    setHeader((prev) => ({
      ...prev,
      actualCustomer: value,
      actualCustomerId: customer ? String(customer.cus_id ?? "") : "",
      verticalActual: customer?.cus_industry || "",
    }));
  }

  function handleAttentionNameChange(value) {
    const contact = findContactByName(rrContacts, value);

    setHeader((prev) => {
      const next = { ...prev, attentionName: value };
      if (contact) {
        next.phoneNumber = String(contact.ct_mobile || contact.ct_phone || "");
        next.officeNumber = String(contact.ct_phone || "");
      }
      return next;
    });
  }

  return {
    rrCustomersLoading,
    rrContactsLoading,
    rrCustomers,
    rrContacts,
    handleConsignedCustomerChange,
    handleActualCustomerChange,
    handleAttentionNameChange,
  };
}
