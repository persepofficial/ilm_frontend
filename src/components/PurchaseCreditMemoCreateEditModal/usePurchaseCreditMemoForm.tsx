// purchase-order-bootstrap-ui/src/components/PurchaseCreditMemoCreateEditModal/usePurchaseCreditMemoForm.tsx
import { useState, useMemo, useEffect, useCallback } from "react";
import { apiFetch } from "@/lib/api";
import { useSession } from "next-auth/react";
import { v4 as uuidv4 } from "uuid";
import dayjs from "dayjs";
import type { SearchSelectModalFetchPageFn } from "@/types";
import { SearchModalState } from "@/types/SearchModalState";
import { fetchCreditMemoVendorLotLinePageFn, fetchVendorPurchaseOrderLinePageFn } from "@/lib/services/purchase_order";
import { fetchCompanyCodeListPageFn } from "@/lib/services/company_code";
import { fetchVendorListPageFn } from "@/lib/services/vendor";
import { fetchUserListPageFn } from "@/lib/services/user";
import { fetchPaymentTermListPageFn } from "@/lib/services/payment_term";
import { fetchItemListPageFn, fetchItemAssemblyBomListPageFn } from "@/lib/services/item";
import { fetchAccountListPageFn } from "@/lib/services/account";
import { fetchLocationCodeListPageFn } from "@/lib/services/location_code";
import { validatePurchaseCreditMemoForm } from "./validatePurchaseCreditMemoForm";
import { PurchaseOrderFormValidation } from "@/types/PurchaseOrderFormValidation";
import { createPurchaseCreditMemo, updatePurchaseCreditMemo } from "@/lib/services/transaction";
import { fetchPurchaseCreditMemoDetail } from "@/lib/services/purchase_credit_memo";

export function usePurchaseCreditMemoForm({ show, onHide, mode, onSaved, companyCodeId = null, companyCodeLabel = null, vendorId = null, vendorIdLabel = null, paymentTermsId = null, paymentTermsLabel = null, id = null, }) {



    const { data: session } = useSession();
    const accessToken = session?.accessToken;
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [header, setHeader] = useState({});
    const [lineItems, setLineItems] = useState([]);
    const [validationErrors, setValidationErrors] = useState<PurchaseOrderFormValidation>({
        valid: true,
        errors: { global: [], header: {}, lineItems: [] }
    });
    const [searchModal, setSearchModal] = useState<SearchModalState>({
        show: false,
        title: "",
        fetchPage: null,
        onSelect: null,
        extraParams: undefined,
    });


    useEffect(() => {
        if (show && mode === "create") {

            // Clear all fields when opening "Create" mode
            setHeader({
                number: "",
                company_code: companyCodeId,
                company_code_label: companyCodeLabel,
                company_code_disabled: companyCodeId === null ? false : true,
                vendor: vendorId,
                vendor_label: vendorIdLabel,
                vendor_disabled: vendorId === null ? false : true,
                payment_term: paymentTermsId,
                payment_term_label: paymentTermsLabel,
                payment_term_disabled: paymentTermsId === null ? false : true,
                date: new Date().toISOString().slice(0, 10), // YYYY-MM-DD for <input type="date" />
                due_date: new Date(Date.now() + 1 * 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
                expected_time_of_departure: new Date(Date.now() + 5 * 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
                expected_time_of_arrival: new Date(Date.now() + 8 * 8 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
                estimated_tariff_total: 0.00,
                estimated_freight_total: 0.00,
            });



            // console.log('usePurchaseCreditMemoForm -> header', header);

            // ✅ Create any number of empty lines
            setLineItems(createEmptyLines(DEFAULT_LINE_COUNT));
        }
        else if (show && mode === "edit") {
            loadDetail();

            console.log('usePurchaseCreditMemoForm -> show...........', show);
            console.log('usePurchaseCreditMemoForm -> mode...........', mode);
            console.log('usePurchaseCreditMemoForm -> accessToken....', accessToken);
            console.log('usePurchaseCreditMemoForm -> id....', id);
        }
    }, [show, mode]);

    const loadDetail = async () => {

        if (!accessToken || !id) return;

        console.log('loading usePurchaseCreditMemoForm');

        setLoading(true);

        setError(null);

        try {
            const data = await fetchPurchaseCreditMemoDetail(accessToken, id);
            const paymentTermId =
                data.payment_terms?.id ??
                data.payment_terms_detail?.id ??
                data.payment_term_detail?.id ??
                data.payment_terms ??
                data.payment_term ??
                null;
            const paymentTermLabel =
                data.payment_terms_detail?.display_name ||
                data.payment_terms_detail?.code ||
                data.payment_terms?.display_name ||
                data.payment_terms?.code ||
                data.payment_term_detail?.display_name ||
                data.payment_term_detail?.code ||
                "";
            setHeader({
                number: data.number,
                company_code: data.company_code_detail?.id,
                company_code_label: data.company_code_detail ? `${data.company_code_detail.code} - ${data.company_code_detail.name}` : "",
                company_code_disabled: !!data.company_code_detail?.code,
                vendor: data.vendor_detail?.id,
                vendor_label: data.vendor_detail ? `${data.vendor_detail.number} - ${data.vendor_detail.display_name}` : "",
                vendor_disabled: !!data.vendor_detail?.id,
                payment_term: paymentTermId,
                payment_term_label: paymentTermLabel,
                payment_term_disabled: !!paymentTermId,
                date: data.credit_memo_date || data.posting_date || "",
                due_date: data.due_date  || "",
            });

            // Map and normalize line_items
            const lineItems = (data.lines || []).map((line) => {
                const purchaseOrderLotLineId = line.purchase_order_lot_line_id ?? line.purchase_order_lot_line;
                const purchaseOrderLineId = line.purchase_order_line_id ?? line.purchase_order_line;
                const lineType = line.line_type;
                return {
                    _uuid: uuidv4(),

                    delete: false,

                    id: line.id,

                    type: lineType,

                    purchase_order_lot_line: purchaseOrderLotLineId,
                    purchase_order_lot_line_label: line.purchase_order_lot_line_label || "",
                    purchase_order_line: purchaseOrderLineId,
                    purchase_order_line_label: line.purchase_order_line_label || "",
                    item: line.item || null,
                    item_label: line.item_number || "",

                    gl_account: line.account || null,
                    gl_account_label: line.account
                        ? `${line.account_number || ""}${line.account_name ? " - " + line.account_name : ""}`
                        : "",

                    assembly_item: line.assembly_item || null,
                    assembly_item_label: line.assembly_item_label || null,

                    location_code: line.location || null,
                    location_code_label: line.location_code || "",

                    location_code_disabled:
                        lineType === "gl_account" || lineType === "purchase_order_line",
                    item_disabled:
                        Boolean(purchaseOrderLotLineId)
                        || lineType === "gl_account"
                        || lineType === "purchase_order_line"
                        || lineType === "purchase_order_lot_line",
                    assembly_item_disabled:
                        Boolean(purchaseOrderLotLineId)
                        || lineType === "gl_account"
                        || lineType === "purchase_order_line"
                        || lineType === "purchase_order_lot_line",
                    unit_cost_disabled: false,

                    hts_code: line.tax_code,

                    description: line.description,

                    quantity: Number(line.quantity) || 0,
                    unit_cost: Number(line.unit_cost) || 0,
                };
            });


            setLineItems(lineItems)


            // ✅ Create any number of empty lines
            setLineItems([
                ...lineItems,
                ...createEmptyLines(DEFAULT_LINE_COUNT - lineItems.length)
            ]);

        } catch (err: any) {
            console.error("Failed to fetch purchase order:", err);
            setError(err.message || "Failed to load purchase order details");
        } finally {
            setLoading(false);
        }
    };

    // --------------------------
    // Reset Form When Modal Opens
    // --------------------------
    const DEFAULT_LINE_COUNT = 10;

    const makeEmptyLine = () => ({
        _uuid: uuidv4(),
        delete: false,
        type: "purchase_order_lot_line",
        assembly_number: "",
        description: "",
        hts_code: "",
        quantity: 0,
        unit_cost: 0,
        total: 0,
        item: "",
        item_label: "",
        item_description: "",
        location_code_label: "",
        location_code: "",
        location_code_disabled: true,
        item_disabled: false,
        assembly_item: "",
        assembly_item_label: "",
        assembly_item_description: "",
        assembly_item_disabled: false,
        unit_cost_disabled: false,
    });

    const createEmptyLines = (count: number) => Array.from({ length: count }, () => makeEmptyLine());

    // --------------------------
    // SEARCH MODAL CONTROL
    // --------------------------  
    const openSearchModal = (config: {
        show: boolean;
        title: string;
        fetchPage: SearchSelectModalFetchPageFn;
        onSelect: (opt) => void;
        extraParams?: any;
    }) => setSearchModal(config);

    const closeSearchModal = () => setSearchModal((prev) => ({ ...prev, show: false }));

    // --------------------------
    // COMPUTED
    // --------------------------
    const handleSetLineItems = (uuid: string, field: string, value: any) => {
        setLineItems((prev) => {
            let updated = [...prev];

            // 1️⃣ Handle delete
            if (field === "delete" && value === true) {
                updated = updated.filter((line) => line._uuid !== uuid);
            }
            else {
                // 2️⃣ Update specific field
                updated = updated.map((line) =>
                    line._uuid === uuid ? { ...line, [field]: value } : line
                );
            }

            // 3️⃣ Ensure minimum DEFAULT_LINE_COUNT
            const filledLines = updated.filter(
                (line) => line.item || line.gl_account || line.description || line.quantity > 0
            );

            if (updated.length < DEFAULT_LINE_COUNT) {
                // Always ensure at least DEFAULT_LINE_COUNT lines
                updated = [
                    ...updated,
                    ...createEmptyLines(DEFAULT_LINE_COUNT - updated.length),
                ];
            } else if (filledLines.length >= DEFAULT_LINE_COUNT) {
                // If table already has 10+ filled lines → always add one blank line
                const hasEmptyLine = updated.some(
                    (line) =>
                        !line.item && !line.gl_account && !line.description && line.quantity === 0
                );

                if (!hasEmptyLine) {
                    updated = [...updated, makeEmptyLine()];
                }
            }

            // console.log('handleSetLineItems', updated)

            return updated;
        });
    };

    const totalAmount = useMemo(
        () => lineItems.reduce((s, i) => s + Number(i.quantity || 0) * Number(i.unit_cost || 0), 0),
        [lineItems]
    );

    // --------------------------
    // SAVE HANDLER
    // --------------------------
    const handleSave = useCallback(async () => {
        const payload = { header, lineItems, mode };
        const { valid, errors, cleanedPayload } = validatePurchaseCreditMemoForm(payload);

        setValidationErrors(errors);

        if (!valid) {
            console.warn("❌ Validation failed:", errors);
            return;
        }

        try {

            const result = mode == 'create' ? await createPurchaseCreditMemo(accessToken, cleanedPayload) : await updatePurchaseCreditMemo(accessToken, cleanedPayload, id)

            // console.log(`✅ PO ${mode == 'update' ? "updated" : "created"} successfully:`, result);

            // Optional: trigger parent refresh or close modal
            if (onSaved) onSaved(result);

            onHide?.();

        }
        catch (err: any) {
            console.error("❌ Failed to save PO:", err);


            setValidationErrors({
                ...errors,
                global: ["An error occurred while saving the Purchase Order."],
            });
        }
    }, [header, lineItems, mode, accessToken, onSaved, onHide]);


    return {
        show,
        onHide,
        mode,
        companyCodeId,
        companyCodeLabel,
        vendorId,
        id,
        header,
        setHeader,
        lineItems,
        handleSetLineItems,
        validationErrors,
        // lineErrors,
        totalAmount,
        handleSave,
        openSearchModal,
        searchModal,
        closeSearchModal,
        fetchCompanyCodeListPageFn,
        fetchAvailableVendorLotLinePageFn: fetchCreditMemoVendorLotLinePageFn,
        fetchVendorListPageFn,
        fetchUserListPageFn,
        fetchPaymentTermListPageFn,
        fetchItemListPageFn,
        fetchItemAssemblyBomListPageFn,
        fetchAccountListPageFn,
        fetchLocationListPageFn: fetchLocationCodeListPageFn,
        fetchAvailablePurchaseOrderLinePageFn: fetchVendorPurchaseOrderLinePageFn
    };
}
