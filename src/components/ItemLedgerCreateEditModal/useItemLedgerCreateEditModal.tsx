import { useState, useEffect, useMemo, useCallback } from "react";
import { useSession } from "next-auth/react";
import { v4 as uuidv4 } from "uuid";
import type { SearchSelectModalFetchPageFn } from "@/types/SearchSelectModalFetchPageFn";
import type { SearchSelectModalProps } from "@/types/SearchSelectModalProps";
import { SearchModalState } from "@/types/SearchModalState";
import {
  validateItemLedgerCreateEditModal,
  ItemLedgerFormValues,
  ItemLedgerLineFormValues,
  ItemLedgerValidationErrors,
} from "./validateItemLedgerCreateEditModal";
import {
  createItemLedger,
  updateItemLedger,
  fetchItemLedgerDetail,
  fetchAvailableItemLedgerLotLinePageFn,
} from "@/lib/services/transaction";
import { fetchCompanyCodeListPageFn } from "@/lib/services/company_code";
import { fetchVendorListPageFn } from "@/lib/services/vendor";
import { fetchItemListPageFn, fetchItemAssemblyBomListPageFn } from "@/lib/services/item";
import { fetchLocationCodeListPageFn } from "@/lib/services/location_code";

type UseItemLedgerCreateEditModalProps = {
  show: boolean;
  onHide?: () => void;
  mode: "create" | "edit";
  id?: number | null;
  onSaved?: (result: any) => void;
  companyCodeId?: number | null;
  companyCodeLabel?: string | null;
  vendorId?: number | null;
  vendorLabel?: string | null;
};

export type ItemLedgerOpenSearchModalConfig = Omit<SearchSelectModalProps, "show"> & {
  requireEntryType?: boolean;
};

const DEFAULT_LINE_COUNT = 10;

const makeEmptyLine = (): ItemLedgerLineFormValues => ({
  _uuid: uuidv4(),
  purchase_order_lot_line_id: null,
  purchase_order_lot_line_label: "",
  item: null,
  item_label: "",
  assembly_item: null,
  assembly_item_label: "",
  location_code: null,
  location_code_label: "",
  location_code_id: null,
  quantity: 0,
  direct_unit_cost: 0,
  total_cost: 0,
});

const createEmptyLines = (count: number) => Array.from({ length: count }, () => makeEmptyLine());

const resequenceLines = (lines: ItemLedgerLineFormValues[]) =>
  lines.map((line, index) => ({ ...line, sequence: index + 1 }));

const hasLineData = (line: ItemLedgerLineFormValues) => {
  return (
    Boolean(line.purchase_order_lot_line_id) ||
    Boolean(line.item) ||
    Boolean(line.assembly_item) ||
    Boolean(line.location_code) ||
    Number(line.quantity) !== 0 ||
    Number(line.direct_unit_cost) !== 0
  );
};

const ensureLineBuffer = (lines: ItemLedgerLineFormValues[]) => {
  let updated = lines;
  if (updated.length < DEFAULT_LINE_COUNT) {
    updated = [...updated, ...createEmptyLines(DEFAULT_LINE_COUNT - updated.length)];
  }

  const hasBlankRow = updated.some((line) => !hasLineData(line));
  if (!hasBlankRow) {
    updated = [...updated, makeEmptyLine()];
  }

  return resequenceLines(updated);
};

const initialHeaderState: ItemLedgerFormValues = {
  posting_date: new Date().toISOString().slice(0, 10),
  entry_type: "purchase_receipt",
  company_code: null,
  company_code_label: "",
  vendor: null,
  vendor_label: "",
  notes: "",
  company_code_disabled: false,
  vendor_disabled: false,
};

export function useItemLedgerCreateEditModal({
  show,
  onHide,
  mode,
  id = null,
  onSaved,
  companyCodeId = null,
  companyCodeLabel = "",
  vendorId = null,
  vendorLabel = "",
}: UseItemLedgerCreateEditModalProps) {
  const { data: session } = useSession();
  const accessToken = session?.accessToken;
  const [header, setHeader] = useState<ItemLedgerFormValues>(initialHeaderState);
  const [lineItems, setLineItems] = useState<ItemLedgerLineFormValues[]>(() => createEmptyLines(DEFAULT_LINE_COUNT));
  const [validationErrors, setValidationErrors] = useState<ItemLedgerValidationErrors>({ header: {}, lineItems: {}, global: [] });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchModal, setSearchModal] = useState<SearchModalState>({
    show: false,
    title: "",
    fetchPage: null,
    onSelect: null,
  });

  const buildDefaultHeader = useCallback(() => {
    return {
      ...initialHeaderState,
      company_code: companyCodeId ?? initialHeaderState.company_code,
      company_code_label: companyCodeLabel ?? "",
      company_code_disabled: Boolean(companyCodeId),
      vendor: vendorId ?? initialHeaderState.vendor,
      vendor_label: vendorLabel ?? "",
      vendor_disabled: Boolean(vendorId),
    };
  }, [companyCodeId, companyCodeLabel, vendorId, vendorLabel]);

  const disableEntryControls = !Boolean(header.entry_type);
  const isEntryTypeSelected = !disableEntryControls;

  const openSearchModal = (config: ItemLedgerOpenSearchModalConfig) => {
    const { requireEntryType = true, onHide, ...rest } = config;
    if (requireEntryType && disableEntryControls) return;
    setSearchModal({ ...rest, show: true });
  };

  const closeSearchModal = () => {
    setSearchModal((prev) => ({ ...prev, show: false }));
  };

  const loadDetail = useCallback(async () => {
    if (!accessToken || id == null) return;
    try {
      const data: any = await fetchItemLedgerDetail(accessToken, id);
      const companyCodeValue =
        data?.company_code?.id ?? data?.company_code ?? null;
      const companyCodeLabel =
        data?.company_code_label ??
        (data?.company_code &&
        typeof data.company_code === "object" &&
        data.company_code.code
          ? `${data.company_code.code}${data.company_code.name ? ` - ${data.company_code.name}` : ""}`
          : "");
      const vendorSource = data?.vendor;
      const vendorValue =
        vendorSource && typeof vendorSource === "object"
          ? vendorSource?.id ?? null
          : vendorSource ?? null;
      const vendorLabel =
        data?.vendor_label ??
        (vendorSource &&
        typeof vendorSource === "object" &&
        vendorSource?.number &&
        vendorSource?.display_name
          ? `${vendorSource.number} - ${vendorSource.display_name}`
          : "");

      setHeader({
        posting_date: data?.posting_date || new Date().toISOString().slice(0, 10),
        entry_type: data?.entry_type || "purchase_receipt",
        company_code: companyCodeValue,
        company_code_label: companyCodeLabel,
        vendor: vendorValue,
        vendor_label: vendorLabel,
        notes: data?.notes || "",
      });

        const mappedLines = (data?.lines || []).map((line: any) => ({
          _uuid: uuidv4(),
          id: line?.id ?? null,
          purchase_order_lot_line_id:
            line?.purchase_order_lot_line ?? line?.purchase_order_lot_line_id ?? null,
          purchase_order_lot_line_label:
            line?.purchase_order_lot_line_label ||
            line?.purchase_order_lot_line_display?.number ||
            "",
          item: line?.item?.id ?? line?.item ?? null,
          item_label:
            line?.item_display?.number ||
            line?.item_display?.display_name ||
            line?.item_label ||
            "",
          assembly_item: line?.assembly_item?.id ?? line?.assembly_item ?? null,
          assembly_item_label:
            line?.assembly_item_display?.number ||
            line?.assembly_item_display?.display_name ||
            line?.assembly_item_label ||
            "",
          location_code:
            line?.location_code?.id ?? line?.location_code ?? line?.location_code_display?.id ?? null,
          location_code_label:
            line?.location_code_display?.code ||
            line?.location_code_display?.display_name ||
            line?.location_code_label ||
            "",
          location_code_id:
            line?.location_code_display?.id ??
            line?.location_code_id ??
            line?.location_code?.id ??
            null,
        quantity: Number(line?.quantity) || 0,
        direct_unit_cost: Number(line?.direct_unit_cost) || 0,
        total_cost: Number(line?.quantity || 0) * Number(line?.direct_unit_cost || 0),
      }));

      setLineItems(ensureLineBuffer([...mappedLines, ...createEmptyLines(Math.max(0, DEFAULT_LINE_COUNT - mappedLines.length))]));
    } catch (error) {
      console.error("Failed to load inventory transaction detail", error);
    }
  }, [accessToken, id]);

  useEffect(() => {
    if (!show) {
      setHeader(buildDefaultHeader());
      setLineItems(createEmptyLines(DEFAULT_LINE_COUNT));
      setValidationErrors({ header: {}, lineItems: {}, global: [] });
      setSearchModal({ show: false, title: "", fetchPage: null, onSelect: null });
      return;
    }

    if (mode === "create") {
      setHeader(buildDefaultHeader());
      setLineItems(createEmptyLines(DEFAULT_LINE_COUNT));
      setValidationErrors({ header: {}, lineItems: {}, global: [] });
    } else if (mode === "edit") {
      loadDetail();
    }
  }, [show, mode, loadDetail, buildDefaultHeader]);

  const handleSetLineItems = (uuid: string, field: string, value: any) => {
    if (!isEntryTypeSelected) return;
    setLineItems((prev) => {
      const updated = prev.map((line) => {
        if (line._uuid !== uuid) return line;
        const nextValue = ["quantity", "direct_unit_cost"].includes(field)
          ? Number(value === "" ? 0 : value)
          : value;
        const updatedLine: ItemLedgerLineFormValues = { ...line, [field]: nextValue };

        if (field === "quantity" || field === "direct_unit_cost") {
          const quantity = field === "quantity" ? Number(nextValue) : Number(line.quantity || 0);
          const directUnitCost = field === "direct_unit_cost" ? Number(nextValue) : Number(line.direct_unit_cost || 0);
          updatedLine.quantity = quantity;
          updatedLine.direct_unit_cost = directUnitCost;
          updatedLine.total_cost = Number((quantity * directUnitCost).toFixed(2));
        }

        if (field === "item" && updatedLine.item && updatedLine.item !== line.item) {
          updatedLine.item_label = updatedLine.item_label || "";
        }

        return updatedLine;
      });

      return ensureLineBuffer(updated);
    });
  };

  const removeLine = (uuid: string) => {
    if (disableEntryControls) return;
    setLineItems((prev) => ensureLineBuffer(prev.filter((line) => line._uuid !== uuid)));
  };

  const totalAmount = useMemo(
    () => lineItems.reduce((acc, line) => acc + Number(line.quantity || 0) * Number(line.direct_unit_cost || 0), 0),
    [lineItems],
  );

    const handleSave = useCallback(async () => {
        if (!accessToken) return;
        const payload = { header, lines: lineItems };
                      const { valid, errors, cleanedPayload } = validateItemLedgerCreateEditModal(payload);
        setValidationErrors(errors);

        if (!valid) return;
        console.log("Validated inventory ledger payload", cleanedPayload);

        const flattenedPayload = {
            ...cleanedPayload.header,
            lines: cleanedPayload.lines,
        };
        setIsSubmitting(true);
        try {
      const result =
            mode === "create"
              ? await createItemLedger(accessToken, flattenedPayload)
              : await updateItemLedger(accessToken, flattenedPayload, id as number);

      if (onSaved) onSaved(result);
      onHide?.();
    } catch (error) {
      console.error("Failed to save inventory transaction", error);
      setValidationErrors((prev) => ({
        ...prev,
        global: ["An error occurred while saving the inventory transaction."],
      }));
    } finally {
      setIsSubmitting(false);
    }
  }, [header, lineItems, accessToken, mode, id, onSaved, onHide]);

  return {
    show,
    onHide,
    mode,
    id,
    header,
    setHeader,
    lineItems,
    handleSetLineItems,
    removeLine,
    validationErrors,
    totalAmount,
    handleSave,
    isSubmitting,
    openSearchModal,
    searchModal,
    closeSearchModal,
    fetchCompanyCodeListPageFn,
    fetchVendorListPageFn,
    fetchItemListPageFn,
    fetchItemAssemblyBomListPageFn,
    fetchLocationCodeListPageFn,
    fetchAvailableItemLedgerLotLinePageFn,
    disableEntryControls,
  };
}

export type ItemLedgerCreateEditModalProps = UseItemLedgerCreateEditModalProps;
