// purchase-order-bootstrap-ui/src/components/PuchaseOrderCreateEditModal/usePurchaseOrderForm.tsx

import { useState, useMemo, useEffect, useCallback } from "react";
import { apiFetch } from "@/lib/api";
import { useSession } from "next-auth/react";
import { v4 as uuidv4 } from "uuid";
import dayjs from "dayjs";
import type { SearchSelectModalFetchPageFn } from "@/types";
import { SearchModalState } from "@/types/SearchModalState";
import { fetchCompanyCodeListPageFn } from "@/lib/services/company_code";
import { fetchVendorListPageFn } from "@/lib/services/vendor";
import { fetchUserListPageFn } from "@/lib/services/user";
import { fetchPaymentTermListPageFn } from "@/lib/services/payment_term";
import { fetchItemListPageFn, fetchItemAssemblyBomListPageFn } from "@/lib/services/item";
import { fetchAccountListPageFn } from "@/lib/services/account";
import { fetchLocationCodeListPageFn } from "@/lib/services/location_code";
import { validatePurchaseOrder } from "@/components/PuchaseOrderCreateEditModal/validatePurchaseOrderForm";
import { PurchaseOrderFormValidation } from "@/types/PurchaseOrderFormValidation";
import { createPurchaseOrder, updatePurchaseOrder } from "@/lib/services/purchase_order";
import { fetchPurchaseOrderDetail } from "@/lib/services/purchase_order";
import { fetchAvailablePurchaseOrderLinePageFn } from "@/lib/services/purchase_order";

export function usePurchaseOrderForm({ show, onHide, mode, onSaved, id = null }) {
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
    });

    // --------------------------
    // Reset Form When Modal Opens
    // --------------------------
    const DEFAULT_LINE_COUNT = 10;

    const makeEmptyLine = () => ({
        _uuid: uuidv4(),
        delete: false,
        type: "item",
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
        location_code_disabled: false,
        assembly_item: "",
        assembly_item_label: "",
        assembly_item_description: "",
    });

    const createEmptyLines = (count: number) => Array.from({ length: count }, () => makeEmptyLine());

    function toYMD(date) {
        if (!date) return null;
        const d = new Date(date);
        return d.toLocaleDateString("en-CA"); // YYYY-MM-DD   ✅ NO timezone shift
    }

    const loadDetail = async () => {

        if (!accessToken || !id) return;

        setLoading(true);

        setError(null);

        try {
            const data = await fetchPurchaseOrderDetail(accessToken, id);
            // console.log(data)



            setHeader({
                company_code: data.company_code.id,
                company_code_label: `${data.company_code.code} - ${data.company_code.name}`,
                assigned_user: data.assigned_user.id,
                assigned_user_label: `${data.assigned_user.full_name} - ${data.assigned_user.display_role}`,
                vendor: data.vendor?.id || null,
                vendor_label: data.vendor?.number && data.vendor?.display_name ? `${data.vendor?.number} - ${data.vendor?.display_name}` : "",
                payment_term: data.payment_terms?.id || null,
                payment_term_label: data.payment_terms?.code ? data.payment_terms?.code : "",
                number: data.number,
                status: data.status,
                order_date: data.order_date,
                estimated_inspection_date: data.estimated_inspection_date,
                expected_time_of_departure: data.expected_time_of_departure,
                expected_time_of_arrival: data.expected_time_of_arrival,
                expected_payment_date: data.expected_payment_date,
                estimated_tariff_total: data.estimated_tariff_total || 0.00,
                estimated_freight_total: data.estimated_freight_total || 0.00,
            });

            // Map and normalize line_items
            const lineItems = (data.line_items || []).map((line) => ({
                _uuid: uuidv4(),

                delete: false,

                id: line.id,

                type: line.line_type,

                gl_account: line.gl_account_display?.id,
                gl_account_label: `${line.gl_account_display?.number} - ${line.gl_account_display?.display_name}`,

                item: line.item_display?.id,
                item_label: line.item_display?.number,

                assembly_item: line.assembly_item_display?.id,
                assembly_item_label: line.assembly_item_display?.number,
                assembly_item_description: line.assembly_item_display?.display_name,

                location_code: line.location_code_display?.id,
                location_code_label: line.location_code_display?.code,

                location_code_disabled: line.gl_account_display == null ? false : true,
                assembly_item_disabled: line.gl_account_display == null ? false : true,

                hts_code: line.hts_code,

                description: line.description,

                quantity: parseInt(line.quantity),
                unit_cost: line.direct_unit_cost,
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

    useEffect(() => {
        if (show && mode === "create") {
            // Clear all fields when opening "Create" mode
            setHeader({
                status: "draft",
                order_date: new Date().toISOString().slice(0, 10), // YYYY-MM-DD for <input type="date" />
                estimated_inspection_date: new Date(Date.now() + 4 * 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
                expected_time_of_departure: new Date(Date.now() + 5 * 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
                expected_time_of_arrival: new Date(Date.now() + 8 * 8 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
                expected_payment_date: new Date(Date.now() + 6 * 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
                estimated_tariff_total: 0.00,
                estimated_freight_total: 0.00,
            });

            // ✅ Create any number of empty lines
            setLineItems(createEmptyLines(DEFAULT_LINE_COUNT));
        }
        else if (show && mode === "edit") {
            loadDetail();
        }
    }, [show, mode]);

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
    const handleSetLineItemsOld = (uuid: string, field: string, value: any) => {

        setLineItems((prev) => {
            // ✅ Conditional logic
            if (prev.length == 0) {
                console.warn("No lines to update.");
                return prev; // or [] if you want to reset
            }

            // ✅ Return updated array
            return prev.map((line) =>
                line._uuid === uuid ? { ...line, [field]: value } : line
            );
        });
    }
    const handleSetLineItems = (uuid: string, field: string, value: any) => {
        setLineItems((prev) => {
            let updated = [...prev];

            // 1️⃣ Handle delete
            if (field === "delete" && value === true) {
                updated = updated.filter((line) => line._uuid !== uuid);
            } else {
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
        const { valid, errors, cleanedPayload } = validatePurchaseOrder(payload);

        setValidationErrors(errors);

        if (!valid) {
            console.warn("❌ Validation failed:", errors);
            return;
        }

        // console.log("✅ Valid PO:", cleanedPayload);

        try {

            const result = mode == 'create' ? await createPurchaseOrder(accessToken, cleanedPayload) : await updatePurchaseOrder(accessToken, cleanedPayload, id)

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
        fetchVendorListPageFn,
        fetchUserListPageFn,
        fetchPaymentTermListPageFn,
        fetchItemListPageFn,
        fetchItemAssemblyBomListPageFn,
        fetchAccountListPageFn,
        fetchLocationListPageFn: fetchLocationCodeListPageFn,
        fetchAvailablePurchaseOrderLinePageFn: fetchAvailablePurchaseOrderLinePageFn
    };
}
