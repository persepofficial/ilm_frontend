// purchase-order-bootstrap-ui/src/components/PurchaseInvoiceCreateEditModal/usePurchaseInvoiceForm.tsx
import { useState, useMemo, useEffect, useCallback } from "react";
import { apiFetch } from "@/lib/api";
import { useSession } from "next-auth/react";
import { v4 as uuidv4 } from "uuid";
import dayjs from "dayjs";
import type { SearchSelectModalFetchPageFn } from "@/types";
import { SearchModalState } from "@/types/SearchModalState";
import { fetchAvailableVendorLotLinePageFn, fetchAvailablePurchaseOrderLinePageFn, fetchVendorPurchaseOrderLinePageFn } from "@/lib/services/purchase_order";
import { fetchCompanyCodeListPageFn } from "@/lib/services/company_code";
import { fetchVendorListPageFn } from "@/lib/services/vendor";
import { fetchUserListPageFn } from "@/lib/services/user";
import { fetchPaymentTermListPageFn } from "@/lib/services/payment_term";
import { fetchItemListPageFn, fetchItemAssemblyBomListPageFn } from "@/lib/services/item";
import { fetchAccountListPageFn } from "@/lib/services/account";
import { fetchLocationCodeListPageFn } from "@/lib/services/location_code";
import { validatePurchaseInvoiceForm } from "./validatePurchaseInvoiceForm";
import { PurchaseOrderFormValidation } from "@/types/PurchaseOrderFormValidation";
import { createPurchaseInvoice, updatePurchaseInvoice } from "@/lib/services/transaction";
import { fetchPurchaseInvoiceDetail } from "@/lib/services/purchase_invoice";

export function usePurchaseInvoiceForm({ show, onHide, mode, onSaved, companyCodeId = null, companyCodeLabel = null, vendorId = null, vendorIdLabel = null, paymentTermsId = null, paymentTermsLabel = null, id = null, }) {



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
        assembly_item: "",
        assembly_item_label: "",
        assembly_item_description: "",
        assembly_item_disabled: false,
    });

    const createEmptyLines = (count: number) => Array.from({ length: count }, () => makeEmptyLine());


    const resetForm = useCallback(() => {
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
            date: new Date().toISOString().slice(0, 10),
            due_date: new Date(Date.now() + 1 * 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
            expected_time_of_departure: new Date(Date.now() + 5 * 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
            expected_time_of_arrival: new Date(Date.now() + 8 * 8 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
            estimated_tariff_total: 0.0,
            estimated_freight_total: 0.0,
        });
        setLineItems(createEmptyLines(DEFAULT_LINE_COUNT));
        setValidationErrors({
            valid: true,
            errors: { global: [], header: {}, lineItems: [] },
        });
        setSearchModal({
            show: false,
            title: "",
            fetchPage: null,
            onSelect: null,
            extraParams: undefined,
        });
        setLoading(false);
        setError(null);
    }, [
        companyCodeId,
        companyCodeLabel,
        vendorId,
        vendorIdLabel,
        paymentTermsId,
        paymentTermsLabel,
    ]);

    useEffect(() => {
        if (!show) {
            resetForm();
            return;
        }
        if (mode === "create") {
            resetForm();
        } else if (mode === "edit") {
            loadDetail();
        }
    }, [show, mode, resetForm]);

    const loadDetail = async () => {

        if (!accessToken || !id) return;

        console.log('loading usePurchaseInvoiceForm');

        setLoading(true);

        setError(null);

        try {
            const data = await fetchPurchaseInvoiceDetail(accessToken, id);
            setHeader({
                number: data.number,
                company_code: data.company_code_detail?.id,
                company_code_label: data.company_code_detail ? `${data.company_code_detail.code} - ${data.company_code_detail.name}` : "",
                company_code_disabled: !!data.company_code_detail?.code,
                vendor: data.vendor_detail?.id,
                vendor_label: data.vendor_detail ? `${data.vendor_detail.number} - ${data.vendor_detail.display_name}` : "",
                vendor_disabled: !!data.vendor_detail?.id,
                payment_term: data.payment_term_detail?.id,
                payment_term_label: data.payment_term_detail?.display_name || "",
                payment_term_disabled: !!data.payment_term_detail?.id,
                date: data.invoice_date || "",
                due_date: data.due_date  || "",
            });

            // Map and normalize line_items
            const lineItems = (data.lines || []).map((line) => ({
                _uuid: uuidv4(),

                delete: false,

                id: line.id,

                type: line.line_type,

                purchase_order_lot_line: line.purchase_order_lot_line_id,
                purchase_order_lot_line_label: line.purchase_order_lot_line_label || "",
                purchase_order_line: line.purchase_order_line,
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
                    line.line_type === "gl_account" || line.line_type === "purchase_order_line",
                item_disabled:
                    Boolean(line.purchase_order_lot_line_id)
                    || line.line_type === "gl_account"
                    || line.line_type === "purchase_order_line"
                    || line.line_type === "purchase_order_lot_line",
                assembly_item_disabled:
                    Boolean(line.purchase_order_lot_line_id)
                    || line.line_type === "gl_account"
                    || line.line_type === "purchase_order_line"
                    || line.line_type === "purchase_order_lot_line",

                hts_code: line.tax_code,

                description: line.description,

                quantity: Number(line.quantity) || 0,
                unit_cost: Number(line.unit_cost) || 0,
            }));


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
        const { valid, errors, cleanedPayload } = validatePurchaseInvoiceForm(payload);
        setValidationErrors(errors);

        if (!valid) {
            console.warn("❌ Validation failed:", errors);
            return;
        }

        try {
            console.log('cleanedPayload',cleanedPayload)

            const result = mode == 'create' ? await createPurchaseInvoice(accessToken, cleanedPayload) : await updatePurchaseInvoice(accessToken, cleanedPayload, id)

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
        fetchAvailableVendorLotLinePageFn,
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
