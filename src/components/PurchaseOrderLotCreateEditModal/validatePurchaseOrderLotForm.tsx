// purchase-order-bootstrap-ui/src/lib/validation/validatePurchaseOrderLotForm.tsx
import dayjs from "dayjs";
import { PurchaseOrderLotLinePayload } from "@/types/PurchaseOrderLotLinePayload";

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
export function validatePurchaseOrderLot(payload: any) {
    const errors: any = { header: {}, lineItems: [], global: [] };
    const { header = {}, lineItems = [] } = payload || {};

    // -----------------------------
    // 1️⃣ HEADER VALIDATION
    // -----------------------------
    const requiredHeaderFields = [
        "purchase_order",
        "number",
        "date",
        "estimated_inspection_date",
        "expected_time_of_departure",
        "expected_time_of_arrival",
    ];

    for (const field of requiredHeaderFields) {
        if (!header[field]) {
            errors.header[field] = "This field is required.";
        }
    }

    // Example date order logic
    if (
        header.order_date &&
        header.estimated_inspection_date &&
        header.expected_time_of_departure &&
        header.expected_time_of_arrival
    ) {
        const od = dayjs(header.order_date);
        const ei = dayjs(header.estimated_inspection_date);
        const etd = dayjs(header.expected_time_of_departure);
        const eta = dayjs(header.expected_time_of_arrival);
        let isBeforeError = false

        console.log("!od.isBefore(ei)", !od.isBefore(ei))

        if (!od.isBefore(ei)) {

            errors.header['order_date'] = "Must be before Insp. Date";

            isBeforeError = true
        }

        if (!ei.isBefore(etd)) {

            errors.header['estimated_inspection_date'] = "Must be before ETD.";

            isBeforeError = true
        }

        if (!etd.isBefore(eta)) {

            errors.header['expected_time_of_departure'] = "Must be before ETA.";

            isBeforeError = true
        }

        if (isBeforeError) {
            errors.global.push(
                "Dates must follow chronological order (Order < Inspection < Departure < Arrival)."
            );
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

        if (line.type === "item") {
            if (!line.item) lineErr.item = "Item is required.";
            if (!line.location_code) lineErr.location_code = "This field is required.";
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

            const createdLine: PurchaseOrderLotLinePayload = {
                po_line_item: line.purhcase_order_line,
                line_type: line.type,
                item: line.item,
                assembly_item: line.assembly_item,
                gl_account: line.gl_account,
                location_code: line.location_code,
                hts_code: line.hts_code,
                description: line.description,
                quantity: line.quantity,
                direct_unit_cost: Number(Number(line.unit_cost).toFixed(2)) || 0,
                amount_excluding_tax: parseFloat((Number(line.unit_cost) * Number(line.quantity)).toFixed(2)),
                amount_including_tax: parseFloat((Number(line.unit_cost) * Number(line.quantity)).toFixed(2)),
                net_amount: parseFloat((Number(line.unit_cost) * Number(line.quantity)).toFixed(2)),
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

    console.log('Object.keys(errors.header).length....', Object.keys(errors.header).length)
    console.log('Object.keys(errors.lineItems).length.', Object.keys(errors.lineItems).length)
    console.log('errors.global.length.................', errors.global.length)

    const valid = Object.keys(errors.header).length === 0 && Object.keys(errors.lineItems).length === 0 && errors.global.length === 0;


    // Normalize optional date strings to undefined so they don't get sent as ""
    const normalizeDate = (val?: string | null) => {
        const trimmed = (val || "").trim();
        return trimmed === "" ? undefined : trimmed;
    };
    
    const einp = normalizeDate(header.estimated_inspection_date);
    const etod = normalizeDate(header.expected_time_of_departure);
    const etoa = normalizeDate(header.expected_time_of_arrival);
    const epd = normalizeDate(header.expected_payment_date);

    const ainp = normalizeDate(header.actual_inspection_date);
    const atod = normalizeDate(header.actual_time_of_departure);
    const atoa = normalizeDate(header.actual_time_of_arrival);

    let cleanedPayload = {
        "purchase_order":header.purchase_order,

        "number":header.number,

        "status": header.status,

        "date": header.date,

        "posting_date": header.date,

        "estimated_inspection_date": einp,
        "expected_time_of_departure": etod,
        "expected_time_of_arrival": etoa,
        "expected_payment_date": epd,

        "estimated_freight_total": header.estimated_freight_total,
        "estimated_tariff_total": header.estimated_tariff_total,

        "port_of_loading":header.port_of_loading,

        "port_of_delivery":header.port_of_delivery,

        "destination_facility":header.destination_facility,

        "actual_inspection_date":ainp,

        "actual_time_of_departure":atod,

        "actual_time_of_arrival":atoa,

        "actual_freight_total":header.actual_freight_total,

        "actual_tariff_total":header.actual_tariff_total,

        "bol_number":header.bol_number,

        "container_size":header.container_size,

        "total_amount": Number(Number(cleanedLinesPayload.reduce((s, i) => s + Number(i.quantity || 0) * Number(i.direct_unit_cost || 0), 0)).toFixed(2)),

        "lot_lines": cleanedLinesPayload
    }

    return { valid, errors, cleanedPayload: cleanedPayload };
}
