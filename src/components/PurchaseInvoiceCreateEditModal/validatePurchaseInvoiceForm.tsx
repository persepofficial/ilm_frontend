// purchase-order-bootstrap-ui/src/components/PurchaseInvoiceCreateEditModal/validatePurchaseInvoiceForm.tsx
// purchase-order-bootstrap-ui/src/lib/validation/validatePurchaseInvoiceForm.tsx
// purchase-order-bootstrap-ui/src/lib/validation/validatePurchaseOrderLotForm.tsx
import dayjs from "dayjs";
import { PurchaseInvoiceLinePayload } from "@/types/PurchaseInvoiceLinePayload";

// -----------------------------
// 🧰 Helper Utilities
// -----------------------------
function addError(errors: Record<string, any>, key: string, message: string) {
    if (!errors[key]) errors[key] = [];
    errors[key].push(message);
}

function toLabel(field: string) {
    return field.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function getHeaderError(
    validationErrors: any,
    fieldName: string
): string | null {
    // try the nested shape: { errors: { header: { fieldName: "msg" } } }
    if (
        validationErrors &&
        validationErrors.errors &&
        validationErrors.errors.header &&
        validationErrors.errors.header[fieldName]
    ) {
        return validationErrors.errors.header[fieldName];
    }

    // try a flat shape: { header: { fieldName: "msg" } }
    if (
        validationErrors &&
        validationErrors.header &&
        validationErrors.header[fieldName]
    ) {
        return validationErrors.header[fieldName];
    }

    // if neither exists, no error for this field
    return null;
}

export function getLineError(
    validationErrors: any,
    uuid: string,
    fieldName: string
): string | null {
    // ✅ Nested shape: { errors: { lineItems: { [uuid]: { fieldName: "msg" } } } }
    if (
        validationErrors &&
        validationErrors.errors &&
        validationErrors.errors.lineItems &&
        validationErrors.errors.lineItems[uuid] &&
        validationErrors.errors.lineItems[uuid][fieldName]
    ) {
        return validationErrors.errors.lineItems[uuid][fieldName];
    }

    // ✅ Flat shape fallback: { lineItems: { [uuid]: { fieldName: "msg" } } }
    if (
        validationErrors &&
        validationErrors.lineItems &&
        validationErrors.lineItems[uuid] &&
        validationErrors.lineItems[uuid][fieldName]
    ) {
        return validationErrors.lineItems[uuid][fieldName];
    }

    // 🚫 No error found
    return null;
}

export function getGlobalError(
    validationErrors: any,
    indexOrAll: number | "all" = "all"
): string | string[] | null {
    // safely drill into the structure
    const globalErrors =
        validationErrors?.errors?.global ??
        validationErrors?.global ??
        [];

    if (!Array.isArray(globalErrors) || globalErrors.length === 0) return null;

    // return all messages or a specific one by index
    if (indexOrAll === "all") {
        return globalErrors;
    }

    if (typeof indexOrAll === "number") {
        return globalErrors[indexOrAll] ?? null;
    }

    return null;
}

// -----------------------------
// 🧮 VALIDATOR
// -----------------------------
export function validatePurchaseInvoiceForm(payload: any) {
    const errors: any = { header: {}, lineItems: [], global: [] };
    const { header = {}, lineItems = [] } = payload || {};

    // -----------------------------
    // 1️⃣ HEADER VALIDATION
    // -----------------------------
    const requiredHeaderFields = [
        "company_code",
        "vendor",
        "payment_term",
        "number",
        "date",
        "due_date",
    ];

    for (const field of requiredHeaderFields) {
        if (!header[field]) {
            errors.header[field] = "This field is required.";
        }
    }
    
    if (header.date && header.due_date) {
        const date = dayjs(header.date);
        const due_date = dayjs(header.due_date);

        console.log('date..........',date);
        console.log('due_date......',due_date);

        if (date.isAfter(due_date)) {
            errors.header["date"] = "Must be on or before Due Date";
            errors.header["due_date"] = "Must be on or after Invoice Date";
        }
    }

    // -----------------------------
    // 2️⃣ LINE ITEM VALIDATION
    // -----------------------------
    const nonDeletedLines = lineItems.filter((l) => !l.delete);
    const nonEmptyLines = nonDeletedLines.filter((line) => {
        const empty =
            line.type &&
            !line.item &&
            !line.gl_account &&
            !line.location_code &&
            !line.description &&
            Number(line.quantity) === 0 &&
            Number(line.unit_cost) === 0;
        return !empty;
    });

    if (nonEmptyLines.length === 0) {
        errors.global.push("At least one non-empty line item is required.");
    }

    // ✅ Structured per-line validation
    errors.lineItems = {};

    const cleanedLinesPayload = []
    nonEmptyLines.forEach((line) => {
        const lineErr: Record<string, string> = {};

        // type required
        if (!line.type) lineErr.type = "This field is required.";

        if (line.type === "item" || line.type === "purchase_order_line") {
            if (!line.item && !line.gl_account) lineErr.item = "Item or G/L Account is required.";
            if (Number(line.quantity) <= 0)
                lineErr.quantity = "Quantity must be greater than 0.";
            if (Number(line.unit_cost) < 0)
                lineErr.unit_cost = "Unit cost cannot be negative.";
        }

        if (line.type === "gl_account") {
            if (!line.gl_account) lineErr.gl_account = "This field is required.";
            if (Number(line.quantity) <= 0)
                lineErr.quantity = "Quantity must be greater than 0.";
            if (Number(line.unit_cost) < 0)
                lineErr.unit_cost = "Unit cost cannot be negative.";
        }
        // Only add if this line has errors
        if (Object.keys(lineErr).length > 0) {
            errors.lineItems[line._uuid] = lineErr;
        }
        else {

            const unitCost = Number(Number(line.unit_cost).toFixed(2)) || 0;
            const qty = Number(line.quantity) || 0;

            const createdLine: PurchaseInvoiceLinePayload = {
                line_type: line.type,
                purchase_order_lot_line_id: line.purchase_order_lot_line,
                purchase_order_line: line.purchase_order_line,
                item: line.item || null,
                account: line.gl_account || null,
                assembly_item: line.assembly_item || null,
                gl_account: line.gl_account || null,
                hts_code: line.hts_code || null,
                description: line.description || null,
                quantity: qty,
                unit_cost: unitCost,
                amount_excluding_tax: parseFloat((unitCost * qty).toFixed(2)),
                amount_including_tax: parseFloat((unitCost * qty).toFixed(2)),
            }

            // ✅ Properly check if "id" exists in the line object
            if ("id" in line && line.id) {
                createdLine.id = line.id;
            }

            cleanedLinesPayload.push(createdLine);

        }
    });

    // -----------------------------
    // 3️⃣ ADD GLOBAL MESSAGE IF ANY HEADER ERRORS
    // -----------------------------
    if (Object.keys(errors.header).length > 0) {
        errors.global.push("Please correct the highlighted header fields.");
    }


    if (Object.keys(errors.lineItems).length > 0) {
        errors.global.push("Please correct the highlighted line-item fields.");
    }

    // console.log('Object.keys(errors.header).length....', Object.keys(errors.header).length)
    // console.log('Object.keys(errors.lineItems).length.', Object.keys(errors.lineItems).length)
    // console.log('errors.global.length.................', errors.global.length)

    const valid = Object.keys(errors.header).length === 0 && Object.keys(errors.lineItems).length === 0 && errors.global.length === 0;

    console.log('header => ',header)

    let cleanedPayload = {
        "company_code": header.company_code,
        "vendor":       header.vendor,
        "payment_term": header.payment_term,
        "date":         header.date,
        "due_date":     header.due_date,
        "number":       header.number,
        "invoice_lines": cleanedLinesPayload
    }


    console.log('cleanedPayload => ',cleanedPayload)

    return { valid, errors, cleanedPayload: cleanedPayload };
}
