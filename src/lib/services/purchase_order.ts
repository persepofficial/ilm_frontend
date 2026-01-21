// purchase-order-bootstrap-ui/src/lib/services/purchase_order.ts
import { API_BASE_URL, apiFetch } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/api_endpoints";
import { signOut } from "next-auth/react";

export type POTrackerReportFilters = {
    vendorId?: number;
    companyCodeId?: number;
    status?: string;
    dateRangeStart?: string;
    dateRangeEnd?: string;
    includeClosedLots?: boolean;
    includeDeleted?: boolean;
    format?: "csv" | "xlsx";
};

export const fetchPurchaseOrderList = async (accessToken: string, pageNumber = 1, pageSize = 10, sortField?: string, sortDir?: string, searchQuery?: string, extraQueryParams?: string) => {

    if (!accessToken) throw new Error("Missing access token");

    const params = new URLSearchParams({
        page: pageNumber.toString(),
        page_size: pageSize.toString(),
    });


    // ✅ Map UI field names → Django ORM field paths
    const sortMap: Record<string, string> = {
        company_code: "company_code__code",
        vendor: "vendor__display_name",
        payment_terms_display_name: "payment_terms__display_name",
        vendor_country: "vendor__country",
    };

    if (sortField) {
        const mappedField = sortMap[sortField] || sortField;
        params.append("ordering", sortDir === "desc" ? `-${mappedField}` : mappedField);
    }

    if (searchQuery) {
        params.append("search", searchQuery);
    }

    // ✅ Combine filters into the final URL
    const baseQuery = params.toString();
    const filterQuery = extraQueryParams ? `&${extraQueryParams}` : "";
    const url = `${API_ENDPOINTS.PURCHASE_ORDER_LIST}?${baseQuery}${filterQuery}`;

    const json = await apiFetch(url, accessToken);

    return {
        results: json.results || json.data || [],
        total: json.count || json.total || 0,
    };
};

export const fetchPurchaseOrderDetail = async (accessToken: string, id: number | string) => {
    if (!accessToken) throw new Error("Missing access token");
    if (id === null || id === undefined) throw new Error("Missing purchase order ID");

    const url =
        typeof API_ENDPOINTS.PURCHASE_ORDER_DETAIL === "function"
            ? API_ENDPOINTS.PURCHASE_ORDER_DETAIL(id)
            : `${API_ENDPOINTS.PURCHASE_ORDER}${id}/`;

    const json = await apiFetch(url, accessToken, { method: "GET" });
    return json;
};

export const createPurchaseOrder = async (accessToken: string, payload: any) => {
    if (!accessToken) throw new Error("Missing access token");
    if (!payload) throw new Error("Missing purchase order payload");

    const url = API_ENDPOINTS.PURCHASE_ORDER; // same base endpoint as list (DRF viewset)

    const response = await apiFetch(url, accessToken, {
        method: "POST",
        body: JSON.stringify(payload),
    });

    return response;
};

export const updatePurchaseOrder = async (accessToken: string, payload: any, id: number | string, { partial = true }: { partial?: boolean } = {}) => {
    if (!accessToken) throw new Error("Missing access token");
    if (!payload) throw new Error("Missing purchase order payload");
    if (id == null) throw new Error("Missing purchase order id");

    const url = API_ENDPOINTS.PURCHASE_ORDER_DETAIL?.(id) ?? `${API_ENDPOINTS.PURCHASE_ORDER}${id}/`;

    return apiFetch(url, accessToken, {
        method: partial ? "PATCH" : "PUT",
        body: JSON.stringify(payload),
    });
};

export const deletePurchaseOrder = async (accessToken: string, id: number | string) => {
    if (!accessToken) throw new Error("Missing access token");
    if (id == null) throw new Error("Missing purchase order id");

    const url = API_ENDPOINTS.PURCHASE_ORDER_DETAIL?.(id) ?? `${API_ENDPOINTS.PURCHASE_ORDER}${id}/`;
    return apiFetch(url, accessToken, { method: "DELETE" });
};

export const fetchPurchaseOrderLot = async (accessToken: string, id: number | string) => {
    if (!accessToken) throw new Error("Missing access token");
    if (id === null || id === undefined) throw new Error("Missing purchase order ID");

    const url = API_ENDPOINTS.PURCHASE_ORDER_LOT_DETAIL(id);

    const json = await apiFetch(url, accessToken, { method: "GET" });

    return json;
};


export const createPurchaseOrderLot = async (accessToken: string, payload: any) => {
    if (!accessToken) throw new Error("Missing access token");
    if (!payload) throw new Error("Missing purchase order payload");

    const url = API_ENDPOINTS.PURCHASE_ORDER_LOT; // same base endpoint as list (DRF viewset)

    const response = await apiFetch(url, accessToken, {
        method: "POST",
        body: JSON.stringify(payload),
    });

    return response;
};

export const updatePurchaseOrderLot = async (accessToken: string, payload: any, id: number | string, { partial = true }: { partial?: boolean } = {}) => {
    if (!accessToken) throw new Error("Missing access token");
    if (!payload) throw new Error("Missing purchase order payload");
    if (id == null) throw new Error("Missing purchase order id");

    const url = API_ENDPOINTS.PURCHASE_ORDER_LOT_DETAIL?.(id) ?? `${API_ENDPOINTS.PURCHASE_ORDER}${id}/`;

    return apiFetch(url, accessToken, {
        method: partial ? "PATCH" : "PUT",
        body: JSON.stringify(payload),
    });
};

export const deletePurchaseOrderLot = async (accessToken: string, id: number | string) => {
    if (!accessToken) throw new Error("Missing access token");
    if (id == null) throw new Error("Missing purchase order lot id");

    const url = API_ENDPOINTS.PURCHASE_ORDER_LOT_DETAIL?.(id) ?? `${API_ENDPOINTS.PURCHASE_ORDER_LOT}${id}/`;

    return apiFetch(url, accessToken, { method: "DELETE" });
};

export const fetchOpenPurchaseOrdersPageFn = async (accessToken, page, query, assembly_bom = null) => {
    const data = await apiFetch(`${API_ENDPOINTS.PURCHASE_ORDER_LIST}?page=${page}&search=${encodeURIComponent(query)}&staus=open`, accessToken);
    const results = data.results || [];
    return {
        rows: results.map((p: any) => ({
            value: p.id,
            label: p.number,
        })),
        hasMore: !!data.next,
    };
};

// New: fetch purchase order lines across all POs for a vendor (no PO ID required)
export const fetchVendorPurchaseOrderLinePageFn = async (accessToken, page, query, extraParams) => {
    const vendorId = extraParams?.vendorId;
    const selectedLineIds = extraParams?.selectedLineIds || [];
    if (!vendorId) throw new Error("Missing vendor ID");

    const params = new URLSearchParams({
        page: page.toString(),
        search: query || "",
        type: "po_line",
    });

    const data = await apiFetch(`${API_ENDPOINTS.AVAILABLE_LINES_FOR_VENDOR(vendorId)}?${params.toString()}`, accessToken);
    let results = data.results || [];

    // Only keep pure purchase order lines (not lot lines)
    results = results.filter((r) => r.type === "purchase_order" && !selectedLineIds.includes(r.id));

    return {
        rows: results.map((p: any) => ({
            value: p.id,
            po_number: p.number || "",
            item_sku: p.item_number || "",
            quantity: Number(p.remaining_qty || 0),
            unit_cost: Number(p.unit_cost || 0),
            label: `${p.number || ""} - ${p.item_number || ""} => ${Number(p.remaining_qty || 0)} - ${Number(p.unit_cost || 0)}`,
            description: p.description || "",
            item: p.item_id || null,
            item_label: p.item_number || "",
            remaining_quantity: Number(p.remaining_qty || 0),
            direct_unit_cost: Number(p.unit_cost || 0),
            gl_account: p.gl_account_id || null,
            gl_account_label: p.gl_account_number || "",
            assembly_item: null,
            assembly_item_label: "",
        })),
        hasMore: !!data.next,
    };
};

export const fetchAvailablePurchaseOrderLinePageFn = async (accessToken, page, query, extraParams) => {
    const purchaseOrderId = extraParams?.purchaseOrderId;
    const selectedLineIds = extraParams?.selectedLineIds || [];
    const purchaseOrderLotId = extraParams?.purchaseOrderLotId; // 🧩 include this when editing

    if (!purchaseOrderId) throw new Error("Missing purchase order ID");

    const queryParams = new URLSearchParams({
        page: page.toString(),
        search: query || "",
    });

    if (purchaseOrderLotId) queryParams.append("exclude_lot_id", purchaseOrderLotId.toString());

    const data = await apiFetch(
        `${API_ENDPOINTS.PURCHASE_ORDER_LINE_AVAILABLE(purchaseOrderId)}?${queryParams.toString()}`,
        accessToken
    );

    let results = data.results || [];

    // ✅ FILTER OUT ALREADY SELECTED LINES
    results = results.filter((p) => !selectedLineIds.includes(p.id));

    // console.log("fetchAvailablePurchaseOrderLinePageFn => ", results);

    return {
        rows: results.map((p) => ({
            value: p.id,
            label: `${p.item?.number} - ${p.item?.display_name} (Aval. ${p.remaining_quantity.toLocaleString()}) @ $${p.direct_unit_cost.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            })}/unit `,
            number: p.item?.number || null,
            description: p.description || null,
            remaining_quantity: p.remaining_quantity || 0,
            direct_unit_cost: p.direct_unit_cost || 0,
            assembly_item_number: p.assembly_item?.number || null,
            location_code: p.location_code.code || null,
        })),
        hasMore: !!data.next,
    };
};


const mapVendorLotLineResult = (p) => {
    const assemblyId =
        p.assembly_item?.id ||
        p.lot_info?.assembly_item_display?.id ||
        p.lot_info?.po_line_item_display?.assembly_item_id ||
        null;
    const assemblyNumber =
        p.assembly_item?.number ||
        p.lot_info?.assembly_item_display?.number ||
        p.lot_info?.po_line_item_display?.assembly_item_number ||
        null;
    const locationCode =
        p.location_code?.code ||
        p.lot_info?.po_line_item_display?.location_code ||
        null;

    if (p.lot_info?.line_type === "item") {
        return {
            value: p.id,
            label: `${p.purchase_order_lot_display?.number} => ${p.item?.number} - (Avail. ${p.remaining_quantity.toLocaleString()}) @ $${p.direct_unit_cost.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            })}/unit`,
            number: p.item?.number || null,
            description: p.description || null,
            remaining_quantity: p.remaining_quantity || 0,
            direct_unit_cost: p.direct_unit_cost || 0,
            assembly_item: assemblyId,
            assembly_item_label: assemblyNumber,
            location_code: locationCode,
            lot_id: p.purchase_order_lot || null,
        };
    }

    if (p.lot_info?.line_type === "po_line") {
        return {
            value: p.id,
            label: `${p.purchase_order_lot_display?.number} => ${p.lot_info?.po_line_item_display?.item_number} - (Avail. ${p.remaining_quantity.toLocaleString()}) @ $${p.direct_unit_cost.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            })}/unit`,
            purchase_order_lot_line_label: p.purchase_order_lot_display?.number || null,
            item: p.lot_info?.po_line_item_display?.item_id || null,
            item_label: p.lot_info?.po_line_item_display?.item_number || null,
            description: p.description || null,
            remaining_quantity: p.remaining_quantity || 0,
            direct_unit_cost: p.direct_unit_cost || 0,
            assembly_item: assemblyId,
            assembly_item_label: assemblyNumber,
            location_code: locationCode,
            lot_id: p.purchase_order_lot || null,
        };
    }
    return null;
};

const buildVendorLotLineFetcher =
    (endpointBuilder: (vendorId: number | string) => string) =>
    async (accessToken, page, query, extraParams) => {
        const vendorId = extraParams?.vendorId;
        const selectedLineIds = extraParams?.selectedLineIds || [];
        const excludeId = extraParams?.excludeId; // e.g., invoice/credit memo being edited

        if (!vendorId) throw new Error("Missing vendor ID");

        const queryParams = new URLSearchParams({
            page: page.toString(),
            search: query || "",
        });

        if (excludeId) queryParams.append("exclude_id", excludeId.toString());

        const data = await apiFetch(
            `${endpointBuilder(vendorId)}?${queryParams.toString()}`,
            accessToken
        );

        let results = data.results || [];

        // ✅ FILTER OUT ALREADY SELECTED LINES
        results = results.filter((line) => !selectedLineIds.includes(line.id));

        const mapped = results.map(mapVendorLotLineResult).filter(Boolean);

        return {
            rows: mapped,
            hasMore: !!data.next,
        };
    };

export const fetchAvailableVendorLotLinePageFn = buildVendorLotLineFetcher(
    API_ENDPOINTS.VENDOR_AVAILABLE_LOT_LINES
);

export const fetchCreditMemoVendorLotLinePageFn = buildVendorLotLineFetcher(
    API_ENDPOINTS.VENDOR_CREDIT_MEMO_LOT_LINES
);


export const downloadPurchaseOrderReport = async (
    accessToken: string
) => {
    if (!accessToken) throw new Error("Missing access token");

    const url = `${API_BASE_URL}${API_ENDPOINTS.PURCHASE_ORDER_REPORT}`;
    const headers = new Headers();
    headers.set("Authorization", `Bearer ${accessToken}`);
    headers.set("Accept", "text/csv");

    const response = await fetch(url, {
        method: "GET",
        headers,
        credentials: "omit",
    });

    if (response.status === 401) {
        console.warn("🔒 Unauthorized while downloading report. Signing out...");
        await signOut({ callbackUrl: "/auth/login" });
        return null;
    }

    if (!response.ok) {
        const text = await response.text();
        throw new Error(`HTTP ${response.status}: ${text}`);
    }

    const blob = await response.blob();
    const disposition = response.headers.get("content-disposition") || "";
    const filenameMatch = disposition.match(/filename="?([^"]+)"?/);
    const filename = filenameMatch
        ? filenameMatch[1]
        : "purchase-order-lot-status.csv";

    return { blob, filename };
};

export const downloadPOTrackerReport = async (
    accessToken: string,
    filters: POTrackerReportFilters = {}
) => {
    if (!accessToken) throw new Error("Missing access token");

    const params = new URLSearchParams();
    if (filters.vendorId) params.append("vendor_id", filters.vendorId.toString());
    if (filters.companyCodeId)
        params.append("company_code_id", filters.companyCodeId.toString());
    if (filters.status) params.append("po_status", filters.status);
    if (filters.dateRangeStart)
        params.append("date_range_start", filters.dateRangeStart);
    if (filters.dateRangeEnd) params.append("date_range_end", filters.dateRangeEnd);
    if (filters.includeClosedLots) params.append("include_closed_lots", "true");
    if (filters.includeDeleted) params.append("include_deleted", "true");

    const format = filters.format === "xlsx" ? "xlsx" : "csv";
    params.append("download_format", format);

    const url = `${API_BASE_URL}${API_ENDPOINTS.REPORTS_PO_TRACKER}?${params.toString()}`;
    const headers = new Headers();
    headers.set("Authorization", `Bearer ${accessToken}`);

    const response = await fetch(url, {
        method: "GET",
        headers,
        credentials: "omit",
    });

    if (response.status === 401) {
        console.warn("🔒 Unauthorized while downloading PO tracker report. Signing out...");
        await signOut({ callbackUrl: "/auth/login" });
        return null;
    }

    if (!response.ok) {
        const text = await response.text();
        throw new Error(`HTTP ${response.status}: ${text}`);
    }

    const blob = await response.blob();
    const disposition = response.headers.get("content-disposition") || "";
    const filenameMatch = disposition.match(/filename="?([^"]+)"?/);
    const filename = filenameMatch
        ? filenameMatch[1]
        : `po-tracker-report.${format}`;

    return { blob, filename };
};
