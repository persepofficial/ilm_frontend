// purchase-order-bootstrap-ui/src/components/VendorPaymentModal/useVendorPaymentForm.tsx
import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import { useSession } from "next-auth/react";
import { fetchVendorOutstandingTransactions, createVendorPayment, fetchVendorPaymentDetail, updateVendorPayment } from "@/lib/services/transaction";
import { fetchVendorListPageFn } from "@/lib/services/vendor";
import { fetchAccountListPageFn } from "@/lib/services/account";
import { SearchModalState } from "@/types/SearchModalState";
import type { SearchSelectModalFetchPageFn } from "@/types";

export function useVendorPaymentForm({
  show,
  onHide,
  onSaved,
  vendorId = null,
  vendorLabel = "",
  mode = "create",
  id = null,
}) {
  const { data: session } = useSession();
  const accessToken = session?.accessToken;

  const getInitialHeader = useCallback(
    () => ({
      vendor: vendorId,
      vendor_label: vendorLabel,
      vendor_disabled: !!vendorId,
      account: null,
      account_label: "",
      document_number: "",
      amount: "",
      posting_date: new Date().toISOString().slice(0, 10),
    }),
    [vendorId, vendorLabel]
  );

  const [header, setHeader] = useState(() => getInitialHeader());

  const [lines, setLines] = useState<any[]>([]);
  const [searchModal, setSearchModal] = useState<SearchModalState>({
    show: false,
    title: "",
    fetchPage: null,
    onSelect: null,
    extraParams: undefined,
  });

  const [validationErrors, setValidationErrors] = useState({
    valid: true,
    errors: { global: [], header: {} as Record<string, string> },
  });

  const [loading, setLoading] = useState(false);

  const resetForm = useCallback(() => {
    setHeader(getInitialHeader());
    setLines([]);
    setValidationErrors({
      valid: true,
      errors: { global: [], header: {} as Record<string, string> },
    });
    setLoading(false);
    setSearchModal({
      show: false,
      title: "",
      fetchPage: null,
      onSelect: null,
      extraParams: undefined,
    });
  }, [getInitialHeader]);

  useEffect(() => {
    setHeader((prev) => ({
      ...prev,
      vendor: vendorId,
      vendor_label: vendorLabel,
      vendor_disabled: !!vendorId,
    }));
  }, [vendorId, vendorLabel]);

  useEffect(() => {
    if (!show) return;
    if (!accessToken) return;
    if (mode === "edit" && id) {
      loadExisting(id);
    } else {
      if (!header.vendor) {
        setLines([]);
        return;
      }
      loadOutstanding();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show, header.vendor, accessToken, mode, id]);

  const prevShowRef = useRef(show);

  useEffect(() => {
    if (!show && prevShowRef.current) {
      resetForm();
    }
    prevShowRef.current = show;
  }, [show, resetForm]);

  const loadExisting = async (paymentId: number | string) => {
    if (!accessToken) return;
    try {
      const data = await fetchVendorPaymentDetail(accessToken, paymentId);
      setHeader((prev) => ({
        ...prev,
        vendor: data.vendor || prev.vendor,
        vendor_label: data.vendor_display_name || prev.vendor_label,
        account: data.account || null,
        account_label: data.account_number && data.account_name
          ? `${data.account_number} - ${data.account_name}`
          : data.account_number || prev.account_label || "",
        document_number: data.document_number || "",
        amount: data.amount || "",
        posting_date: data.posting_date || prev.posting_date,
        vendor_disabled: true,
      }));
      // load outstanding then select lines
      if (data.vendor) {
        await loadOutstanding(data.vendor, data.vendor_payment_lines_detail || [], paymentId);
      }
    } catch (err) {
      console.error("Failed to load vendor payment detail", err);
    }
  };

  const loadOutstanding = async (vendorOverride?: number, preselectLines: any[] = [], excludePaymentId?: number | string | null) => {
    const vendorToUse = vendorOverride || header.vendor;
    if (!accessToken || !vendorToUse) return;
    setLoading(true);
    try {
      const includeInvoiceIds = preselectLines.filter((p) => p.type === "invoice").map((p) => p.id);
      const includeCreditMemoIds = preselectLines.filter((p) => p.type === "credit_memo").map((p) => p.id);
      const includePaymentIds = preselectLines.filter((p) => p.type === "payment").map((p) => p.id);
      const data = await fetchVendorOutstandingTransactions(accessToken, vendorToUse, {
        includeInvoiceIds,
        includeCreditMemoIds,
        includePaymentIds,
        excludePaymentId: excludePaymentId ?? null,
      });
      const enriched = (data || []).map((row: any) => {
        const match = preselectLines.find((p) => p.id === row.id && p.type === row.type);
        const applied = match ? Number(match.payment ?? match.amount ?? 0) : 0;
        const originalOpen = Number(row.open_balance || 0);
        const adjustedOpenBalance = originalOpen + applied;
        return {
          ...row,
          apply: applied,
          open_balance: adjustedOpenBalance,
          // cap edits to the displayed balance (original + prior applied)
          open_balance_original: adjustedOpenBalance,
          selected: !!match,
        };
      });
      // If no data returned, keep lines empty so user sees "No outstanding..."
      setLines(enriched);
    } catch (err) {
      console.error("Failed to load outstanding transactions", err);
    } finally {
      setLoading(false);
    }
  };

  const openSearchModal = (config: {
    show: boolean;
    title: string;
    fetchPage: SearchSelectModalFetchPageFn;
    onSelect: (opt) => void;
    extraParams?: any;
  }) => setSearchModal(config);

  const closeSearchModal = () => setSearchModal((prev) => ({ ...prev, show: false }));

  const toggleLine = (refId: any, type: string, checked: boolean) => {
    setLines((prev) => {
      const next = prev.map((l) =>
        l.id === refId && l.type === type
          ? {
              ...l,
              selected: checked,
              manual: false,
              // only update this row's apply; others remain untouched
              apply: checked
                ? Number(
                    l.open_balance_original != null
                      ? l.open_balance_original
                      : l.open_balance || 0
                  )
                : 0,
            }
          : l
      );
      return next;
    });
  };

  const setApplyAmount = (refId: any, type: string, value: number) => {
    setLines((prev) => {
      const next = prev.map((l) => {
        if (l.id === refId && l.type === type) {
          const ob = l.open_balance_original != null ? Number(l.open_balance_original) : Number(l.open_balance || 0);
          const capped = Math.min(Math.max(Number(value) || 0, 0), Math.abs(ob));
          return { ...l, manual: true, apply: capped, selected: l.selected || capped > 0 };
        }
        return l;
      });
      return next;
    });
  };

  const invoicesApplied = useMemo(
    () =>
      lines
        .filter((l) => l.selected && l.type === "invoice")
        .reduce((sum, l) => sum + (Number(l.apply) || 0), 0),
    [lines]
  );

  const creditsApplied = useMemo(
    () =>
      lines
        .filter((l) => l.selected && (l.type === "credit_memo" || l.type === "payment"))
        .reduce((sum, l) => sum + (Number(l.apply) || 0), 0),
    [lines]
  );

  const amountToApply = invoicesApplied;

  const remainingAmount = useMemo(() => {
    const paymentAmount = header.amount ? Number(header.amount) : 0;
    const raw = paymentAmount + creditsApplied - invoicesApplied;
    return raw < 0 ? -raw : 0;
  }, [header.amount, creditsApplied, invoicesApplied]);

  const amountToCredit = useMemo(() => {
    const delta = invoicesApplied - (creditsApplied + (header.amount ? Number(header.amount) : 0));
    return delta < 0 ? -delta : 0;
  }, [invoicesApplied, creditsApplied, header.amount]);

  const handleSave = useCallback(async () => {
    if (!accessToken) return;
    const nextErrors = {
      valid: true,
      errors: { global: [] as string[], header: {} as Record<string, string> },
    };
    if (!header.vendor) {
      nextErrors.errors.header["vendor"] = "Vendor is required.";
      nextErrors.valid = false;
    }
    if (!header.account) {
      nextErrors.errors.header["account"] = "Account is required.";
      nextErrors.valid = false;
    }
    if (!header.posting_date) {
      nextErrors.errors.header["posting_date"] = "Payment date is required.";
      nextErrors.valid = false;
    }
    if (Number(remainingAmount ?? 0) !== 0) {
      nextErrors.errors.global.push("Remaining Amount must be zero before saving.");
      nextErrors.valid = false;
    }

    setValidationErrors(nextErrors);
    if (!nextErrors.valid) return;

    const selectedLines = lines.filter((l) => l.selected && Number(l.apply || 0) > 0);
    const headerAmount = header.amount ? Number(header.amount) : null;
    const linesTotal = selectedLines.reduce((sum, l) => sum + Number(l.apply || 0), 0);

    const payload = {
      vendor: header.vendor,
      document_number: header.document_number || null,
      posting_date: header.posting_date || null,
      account: header.account,
      amount: headerAmount != null ? headerAmount : linesTotal,
      vendor_payment_lines: selectedLines.map((l) => ({
        id: l.id,
        type: l.type,
        amount: Number(l.apply || 0),
        line_id: l.line_id, // carry backend line id when editing
      })),
    };

    try {
      const result = mode === "edit" && id
        ? await updateVendorPayment(accessToken, id, payload)
        : await createVendorPayment(accessToken, payload);
      onSaved?.(result);
      resetForm();
      onHide?.();
    } catch (err) {
      console.error("Failed to save vendor payment", err);
    }
  }, [accessToken, header, amountToApply, lines, onHide, onSaved, mode, id, remainingAmount, resetForm]);

  return {
    header,
    setHeader,
    lines,
    toggleLine,
    setApplyAmount,
    amountToApply,
    amountToCredit,
    remainingAmount,
    loading,
    searchModal,
    openSearchModal,
    closeSearchModal,
    fetchVendors: fetchVendorListPageFn,
    fetchAccounts: fetchAccountListPageFn,
    handleSave,
    resetForm,
    validationErrors,
  };
}
