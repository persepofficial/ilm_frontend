// purchase-order-bootstrap-ui/src/lib/services/transaction.ts
import { apiFetch } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/api_endpoints";




export const createPurchaseInvoice = async (accessToken: string, payload: any) => {
    if (!accessToken) throw new Error("Missing access token");
    if (!payload) throw new Error("Missing purchase order payload");

    const url = API_ENDPOINTS.PURCHASE_INVOICE;

    const response = await apiFetch(url, accessToken, {
        method: "POST",
        body: JSON.stringify(payload),
    });

    return response;
};

export const updatePurchaseInvoice = async (accessToken: string, payload: any, id: number | string, { partial = true }: { partial?: boolean } = {}) => {
    if (!accessToken) throw new Error("Missing access token");
    if (!payload) throw new Error("Missing purchase order payload");
    if (id == null) throw new Error("Missing purchase order id");

    const url = API_ENDPOINTS.PURCHASE_INVOICE_DETAIL?.(id) ?? `${API_ENDPOINTS.PURCHASE_INVOICE}${id}/`;

    return apiFetch(url, accessToken, {
        method: partial ? "PATCH" : "PUT",
        body: JSON.stringify(payload),
    });
};

export const deletePurchaseInvoice = async (accessToken: string, id: number | string) => {
    if (!accessToken) throw new Error("Missing access token");
    if (id == null) throw new Error("Missing purchase invoice id");

    const url = API_ENDPOINTS.PURCHASE_INVOICE_DETAIL?.(id) ?? `${API_ENDPOINTS.PURCHASE_INVOICE}${id}/`;

    return apiFetch(url, accessToken, {
        method: "DELETE",
    });
};

export const createPurchaseCreditMemo = async (accessToken: string, payload: any) => {
    if (!accessToken) throw new Error("Missing access token");
    if (!payload) throw new Error("Missing purchase credit memo payload");

    const url = API_ENDPOINTS.PURCHASE_CREDIT_MEMO;

    const response = await apiFetch(url, accessToken, {
        method: "POST",
        body: JSON.stringify(payload),
    });

    return response;
};

export const updatePurchaseCreditMemo = async (accessToken: string, payload: any, id: number | string, { partial = true }: { partial?: boolean } = {}) => {
    if (!accessToken) throw new Error("Missing access token");
    if (!payload) throw new Error("Missing purchase credit memo payload");
    if (id == null) throw new Error("Missing purchase credit memo id");

    const url = API_ENDPOINTS.PURCHASE_CREDIT_MEMO_DETAIL?.(id) ?? `${API_ENDPOINTS.PURCHASE_CREDIT_MEMO}${id}/`;

    return apiFetch(url, accessToken, {
        method: partial ? "PATCH" : "PUT",
        body: JSON.stringify(payload),
    });
};

export const deletePurchaseCreditMemo = async (accessToken: string, id: number | string) => {
    if (!accessToken) throw new Error("Missing access token");
    if (id == null) throw new Error("Missing purchase credit memo id");

    const url = API_ENDPOINTS.PURCHASE_CREDIT_MEMO_DETAIL?.(id) ?? `${API_ENDPOINTS.PURCHASE_CREDIT_MEMO}${id}/`;

    return apiFetch(url, accessToken, {
        method: "DELETE",
    });
};

export const createVendorPayment = async (accessToken: string, payload: any) => {
    if (!accessToken) throw new Error("Missing access token");
    if (!payload) throw new Error("Missing vendor payment payload");

    const url = API_ENDPOINTS.VENDOR_PAYMENT;

    return apiFetch(url, accessToken, {
        method: "POST",
        body: JSON.stringify(payload),
    });
};

export const updateVendorPayment = async (accessToken: string, id: number | string, payload: any) => {
    if (!accessToken) throw new Error("Missing access token");
    if (!payload) throw new Error("Missing vendor payment payload");
    if (id == null) throw new Error("Missing vendor payment id");

    const url = API_ENDPOINTS.VENDOR_PAYMENT_DETAIL?.(id) ?? `${API_ENDPOINTS.VENDOR_PAYMENT}${id}/`;

    return apiFetch(url, accessToken, {
        method: "PATCH",
        body: JSON.stringify(payload),
    });
};

export const fetchVendorPaymentDetail = async (accessToken: string, id: number | string) => {
    if (!accessToken) throw new Error("Missing access token");
    if (id == null) throw new Error("Missing vendor payment id");
    const url = API_ENDPOINTS.VENDOR_PAYMENT_DETAIL?.(id) ?? `${API_ENDPOINTS.VENDOR_PAYMENT}${id}/`;
    return apiFetch(url, accessToken, { method: "GET" });
};

export const deleteVendorPayment = async (accessToken: string, id: number | string) => {
    if (!accessToken) throw new Error("Missing access token");
    if (id == null) throw new Error("Missing vendor payment id");

    const url = API_ENDPOINTS.VENDOR_PAYMENT_DETAIL?.(id) ?? `${API_ENDPOINTS.VENDOR_PAYMENT}${id}/`;

    return apiFetch(url, accessToken, { method: "DELETE" });
};

export const fetchVendorOutstandingTransactions = async (
    accessToken: string,
    vendorId: number | string,
    options?: {
        includeInvoiceIds?: Array<number | string>;
        includeCreditMemoIds?: Array<number | string>;
        includePaymentIds?: Array<number | string>;
        excludePaymentId?: number | string;
    }
) => {
    if (!accessToken) throw new Error("Missing access token");
    const params = new URLSearchParams();
    if (options?.includeInvoiceIds?.length) {
        params.append("include_invoice_ids", options.includeInvoiceIds.join(","));
    }
    if (options?.includeCreditMemoIds?.length) {
        params.append("include_credit_memo_ids", options.includeCreditMemoIds.join(","));
    }
    if (options?.includePaymentIds?.length) {
        params.append("include_payment_ids", options.includePaymentIds.join(","));
    }
    if (options?.excludePaymentId != null) {
        params.append("exclude_payment_id", String(options.excludePaymentId));
    }
    const qs = params.toString();
    const url = qs ? `${API_ENDPOINTS.VENDOR_OUTSTANDING(vendorId)}?${qs}` : API_ENDPOINTS.VENDOR_OUTSTANDING(vendorId);
    const json = await apiFetch(url, accessToken, { method: "GET" });
    return json;
};

export const fetchPurchaseInvoicePage = async (accessToken: string, page = 1, pageSize = 50, searchQuery?: string, ordering?: string) => {
    if (!accessToken) throw new Error("Missing access token");
    const params = new URLSearchParams({
        page: page.toString(),
        page_size: pageSize.toString(),
    });
    if (searchQuery) params.append("search", searchQuery);
    if (ordering) params.append("ordering", ordering);
    const url = `${API_ENDPOINTS.PURCHASE_INVOICE}?${params.toString()}`;
    const json = await apiFetch(url, accessToken, { method: "GET" });
    return {
        results: json.results || json.data || [],
        total: json.count || json.total || 0,
    };
};

export const fetchPurchaseCreditMemoPage = async (accessToken: string, page = 1, pageSize = 50, searchQuery?: string, ordering?: string) => {
    if (!accessToken) throw new Error("Missing access token");
    const params = new URLSearchParams({
        page: page.toString(),
        page_size: pageSize.toString(),
    });
    if (searchQuery) params.append("search", searchQuery);
    if (ordering) params.append("ordering", ordering);
    const url = `${API_ENDPOINTS.PURCHASE_CREDIT_MEMO}?${params.toString()}`;
    const json = await apiFetch(url, accessToken, { method: "GET" });
    return {
        results: json.results || json.data || [],
        total: json.count || json.total || 0,
    };
};

export const fetchVendorPaymentPage = async (accessToken: string, page = 1, pageSize = 50, searchQuery?: string, ordering?: string) => {
    if (!accessToken) throw new Error("Missing access token");
    const params = new URLSearchParams({
        page: page.toString(),
        page_size: pageSize.toString(),
    });
    if (searchQuery) params.append("search", searchQuery);
    if (ordering) params.append("ordering", ordering);
    const url = `${API_ENDPOINTS.VENDOR_PAYMENT}?${params.toString()}`;
    const json = await apiFetch(url, accessToken, { method: "GET" });
    return {
        results: json.results || json.data || [],
        total: json.count || json.total || 0,
    };
};

export const fetchPurchaseOrderLot = async (accessToken: string, id: number | string) => {
    if (!accessToken) throw new Error("Missing access token");
    if (id === null || id === undefined) throw new Error("Missing purchase order ID");

    const url = API_ENDPOINTS.PURCHASE_ORDER_LOT_DETAIL(id);

    const json = await apiFetch(url, accessToken, { method: "GET" });

    return json;
};

export const fetchPurchaseInvoiceList = async (accessToken: string, pageNumber = 1, pageSize = 10, sortField?: string, sortDir?: string, searchQuery?: string, extraQueryParams?: string) => {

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
            label: p.id != null ? `${p.item?.number} - ${p.item?.display_name}` : "Select PO Lot Line",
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


export const fetchAvailableVendorLotLinePageFn = async (accessToken, page, query, extraParams) => {
    const vendorId = extraParams?.vendorId;
    const selectedLineIds = extraParams?.selectedLineIds || [];
    const inventoryEntryId = extraParams?.inventoryEntryId;
    const excludeId = extraParams?.excludeId; // e.g., invoice being edited

    if (!vendorId) throw new Error("Missing vendor ID");

    const queryParams = new URLSearchParams({
        page: page.toString(),
        search: query || "",
    });

    if (excludeId) queryParams.append("exclude_id", excludeId.toString());

    const data = await apiFetch(
        `${API_ENDPOINTS.VENDOR_AVAILABLE_LOT_LINES(vendorId)}?${queryParams.toString()}`,
        accessToken
    );

    // console.log('fetchAvailableVendorLotLinePageFn -> data', data)

    let results = data.results || [];

    // ✅ FILTER OUT ALREADY SELECTED LINES
    results = results.filter((line) => !selectedLineIds.includes(line.id));

    // console.log('fetchAvailableVendorLotLinePageFn', results)

    const result_rows = results.map((p) => {
        // console.log('p.lot_info?.line_type', p.lot_info?.line_type)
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
                assembly_item_number: p.assembly_item?.number || null,
                location_code: p.location_code?.code || null,
                lot_id: p.purchase_order_lot || null,
            }

        }
        else if (p.lot_info?.line_type === "po_line") {

            // console.log('p',p)
            return {
                value: p.id,
                label: `${p.purchase_order_lot_display?.number} => ${p.lot_info?.po_line_item_display?.item_number} - (Avail. ${p.remaining_quantity.toLocaleString()}) @ $${p.direct_unit_cost.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                })}/unit`,
                purchase_order_lot_line_label: p.purchase_order_lot_display?.number || null,
                item_label: p.lot_info?.po_line_item_display?.item_number || null,
                description: p.description || null,
                remaining_quantity: p.remaining_quantity || 0,
                direct_unit_cost: p.direct_unit_cost || 0,
                assembly_item_number: p.assembly_item?.number || null,
                location_code: p.location_code?.code || null,
                lot_id: p.purchase_order_lot || null,
            }
        }
        return null;
    })
        .filter(Boolean);

    // console.log('result_rows', result_rows)

    return {
        rows: result_rows,
        hasMore: !!data.next,
    };
};

export const fetchAvailableItemLedgerLotLinePageFn = async (
    accessToken,
    page,
    query,
    extraParams
) => {
    const vendorId = extraParams?.vendorId;
    const selectedLineIds = extraParams?.selectedLineIds || [];
    const inventoryEntryId = extraParams?.inventoryEntryId;
    const entryType = extraParams?.entryType || "purchase_receipt";

    if (!vendorId) throw new Error("Missing vendor ID");

    const queryParams = new URLSearchParams({
        page: page.toString(),
        search: query || "",
    });

    if (inventoryEntryId != null) {
        queryParams.append("entry_id", String(inventoryEntryId));
    }

    if (entryType) {
        queryParams.append("entry_type", entryType);
    }

    const data = await apiFetch(
        `${API_ENDPOINTS.ITEM_LEDGER_AVAILABLE_LOT_LINES(vendorId)}?${queryParams.toString()}`,
        accessToken
    );

    let results = data.results || [];
    results = results.filter((line) => !selectedLineIds.includes(line.id));

    const result_rows = results
        .map((p) => {
            const lotLocation =
                p.location_code_display ||
                p.lot_info?.location_code_display ||
                (p.location_code && {
                    id: p.location_code,
                    code: p.location_code,
                    display_name: p.location_code,
                });
            const locationCode = lotLocation?.code ?? "";
            const locationLabel = lotLocation?.display_name ?? locationCode;
            const locationId = lotLocation?.id ?? null;
            const resolvedItemId =
                p.item?.id ??
                p.po_line_item?.item?.id ??
                p.lot_info?.po_line_item_display?.item_id ??
                p.lot_info?.item?.id;

            if (!resolvedItemId) {
                return null;
            }

            return {
                value: p.id,
                label: `${p.purchase_order_lot_display?.number} => ${p.lot_info?.po_line_item_display?.item_number} - (Avail. ${p.remaining_quantity.toLocaleString()}) @ $${p.direct_unit_cost.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                })}/unit`,
                description: p.description || "",
                remaining_quantity: p.remaining_quantity || 0,
                direct_unit_cost: p.direct_unit_cost || 0,
                location_code: locationCode,
                location_code_label: locationLabel,
                location_code_id: locationId,
                item: resolvedItemId,
                purchase_order_lot_line_label: p.purchase_order_lot_display?.number || "",
                item_label: p.lot_info?.po_line_item_display?.item_number || "",
                assembly_item_number: p.assembly_item?.number || "",
            };
        })
        .filter(Boolean);

    return {
        rows: result_rows,
        hasMore: !!data.next,
    };
};

export const fetchItemLedgerDetail = async (accessToken: string, id: number | string) => {
    if (!accessToken) throw new Error("Missing access token");
    if (id == null) throw new Error("Missing inventory transaction id");

    const url =
        typeof API_ENDPOINTS.ITEM_LEDGER_ENTRY_DETAIL === "function"
            ? API_ENDPOINTS.ITEM_LEDGER_ENTRY_DETAIL(id)
            : `${API_ENDPOINTS.ITEM_LEDGER_ENTRY}${id}/`;

    return apiFetch(url, accessToken, { method: "GET" });
};

export const createItemLedger = async (accessToken: string, payload: any) => {
    if (!accessToken) throw new Error("Missing access token");
    if (!payload) throw new Error("Missing inventory transaction payload");

    const url = API_ENDPOINTS.ITEM_LEDGER_ENTRY;
    return apiFetch(url, accessToken, {
        method: "POST",
        body: JSON.stringify(payload),
    });
};

export const updateItemLedger = async (
    accessToken: string,
    payload: any,
    id: number | string,
    { partial = true }: { partial?: boolean } = {}
) => {
    if (!accessToken) throw new Error("Missing access token");
    if (!payload) throw new Error("Missing inventory transaction payload");
    if (id == null) throw new Error("Missing inventory transaction id");

    const url =
        typeof API_ENDPOINTS.ITEM_LEDGER_ENTRY_DETAIL === "function"
            ? API_ENDPOINTS.ITEM_LEDGER_ENTRY_DETAIL(id)
            : `${API_ENDPOINTS.ITEM_LEDGER_ENTRY}${id}/`;

    return apiFetch(url, accessToken, {
        method: partial ? "PATCH" : "PUT",
        body: JSON.stringify(payload),
    });
};
