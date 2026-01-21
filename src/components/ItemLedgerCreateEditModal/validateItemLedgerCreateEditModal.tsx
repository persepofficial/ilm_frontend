export const entryTypeOptions = ["purchase_receipt", "notice_of_receipt", "transfer"] as const;
export type EntryType = (typeof entryTypeOptions)[number];

export interface ItemLedgerFormValues {
  posting_date: string;
  entry_type: EntryType | "";
  company_code: number | null;
  company_code_label?: string;
  vendor?: number | null;
  vendor_label?: string;
  notes?: string;
  company_code_disabled?: boolean;
  vendor_disabled?: boolean;
}

export interface ItemLedgerLineFormValues {
  _uuid?: string;
  id?: number | null;
  sequence?: number;
  purchase_order_lot_line_id?: number | null;
  purchase_order_lot_line_label?: string;
  item?: number | null;
  item_label?: string;
  assembly_item?: number | null;
  assembly_item_label?: string;
  location_code?: number | null;
  location_code_label?: string;
  location_code_id?: number | null;
  quantity: number;
  direct_unit_cost: number;
  total_cost: number;
}

export interface ItemLedgerPayload {
  header: ItemLedgerFormValues;
  lines: ItemLedgerLineFormValues[];
}

export interface ItemLedgerValidationErrors {
  header: Record<string, string>;
  lineItems: Record<string, Record<string, string>>;
  global: string[];
}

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

export function validateItemLedgerCreateEditModal(payload: ItemLedgerPayload) {
  const errors: ItemLedgerValidationErrors = { header: {}, lineItems: {}, global: [] };
  const { header = {}, lines = [] } = payload || {};

  if (!header.posting_date) {
    errors.header.posting_date = "This field is required.";
  }
  if (!header.entry_type) {
    errors.header.entry_type = "This field is required.";
  }
  if (!header.company_code) {
    errors.header.company_code = "This field is required.";
  }

  const filledLines = lines.filter(hasLineData);

  if (filledLines.length === 0) {
    errors.global.push("At least one inventory line is required.");
  }

  const cleanedLines: ItemLedgerLineFormValues[] = [];

  filledLines.forEach((line, index) => {
    const lineKey = line._uuid || `line-${index}`;
    const lineErrors: Record<string, string> = {};

    if (!line.purchase_order_lot_line_id && !line.item && !line.assembly_item) {
      lineErrors.item = "Item or PO lot line is required.";
    }

    if (line.purchase_order_lot_line_id && !line.item) {
      lineErrors.item = "Item is required for a linked PO lot line.";
    }

    if (!line.location_code) {
      lineErrors.location_code = "Location is required.";
    }

    if (Number(line.quantity) <= 0) {
      lineErrors.quantity = "Quantity must be greater than zero.";
    }

    if (Number(line.direct_unit_cost) < 0) {
      lineErrors.direct_unit_cost = "Direct unit cost cannot be negative.";
    }

    if (Object.keys(lineErrors).length > 0) {
      errors.lineItems[lineKey] = lineErrors;
      return;
    }

    const quantity = Number(line.quantity) || 0;
    const directUnitCost = Number(line.direct_unit_cost) || 0;

    cleanedLines.push({
      id: line.id ?? null,
      purchase_order_lot_line_id: line.purchase_order_lot_line_id ?? null,
      item: line.item ?? null,
      assembly_item: line.assembly_item ?? null,
      location_code: line.location_code ?? null,
      quantity,
      direct_unit_cost: directUnitCost,
      total_cost: Number((quantity * directUnitCost).toFixed(2)),
    });
  });

  const valid =
    Object.keys(errors.header).length === 0 &&
    Object.keys(errors.lineItems).length === 0 &&
    errors.global.length === 0;

  const cleanedHeader: ItemLedgerFormValues = {
    posting_date: header.posting_date,
    entry_type: header.entry_type,
    company_code: header.company_code,
    company_code_label: header.company_code_label,
    vendor: header.vendor,
    vendor_label: header.vendor_label,
    notes: header.notes,
  };

  return {
    valid,
    errors,
    cleanedPayload: {
      header: cleanedHeader,
      lines: cleanedLines,
    },
  };
}
