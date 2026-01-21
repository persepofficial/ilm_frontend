// purchase-order-bootstrap-ui/src/hooks/usePurchaseOrderLotForm.tsx

import { useState, useMemo, useEffect, useCallback } from "react";
import { apiFetch } from "@/lib/api";
import { useSession } from "next-auth/react";
import { v4 as uuidv4 } from "uuid";
import dayjs from "dayjs";
import type { SearchSelectModalFetchPageFn } from "@/types";
import { SearchModalState } from "@/types/SearchModalState";
import { fetchOpenPurchaseOrdersPageFn } from "@/lib/services/purchase_order";
import { fetchAvailablePurchaseOrderLinePageFn } from "@/lib/services/purchase_order";
import { fetchCompanyCodeListPageFn } from "@/lib/services/company_code";
import { fetchVendorListPageFn } from "@/lib/services/vendor";
import { fetchUserListPageFn } from "@/lib/services/user";
import { fetchPaymentTermListPageFn } from "@/lib/services/payment_term";
import { fetchItemListPageFn, fetchItemAssemblyBomListPageFn } from "@/lib/services/item";
import { fetchAccountListPageFn } from "@/lib/services/account";
import { fetchLocationCodeListPageFn } from "@/lib/services/location_code";
import { validatePurchaseOrderLot } from "@/components/PurchaseOrderLotCreateEditModal/validatePurchaseOrderLotForm";
import { PurchaseOrderFormValidation } from "@/types/PurchaseOrderFormValidation";
import { createPurchaseOrderLot, updatePurchaseOrderLot } from "@/lib/services/purchase_order";
import { fetchPurchaseOrderLot } from "@/lib/services/purchase_order";
import { PurchaseOrderLotLineForm } from "@/types/PurchaseOrderLotLineForm";

export function usePurchaseOrderLotForm({ show, onHide, mode, onSaved, purchaseOrderId = null, purchaseOrderLabel = null, purchaseOrderLotTotal = 0, id = null, }) {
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

    const makeEmptyLine = (): PurchaseOrderLotLineForm => ({
        _uuid: uuidv4(),

        delete: false,
        delete_disabled: false,

        type: "po_line",
        type_disabled: false,

        gl_account: null,
        gl_account_label: "",
        gl_account_disabled: false,

        item: null,
        item_label: "",
        item_disabled: false,


        assembly_item: null,
        assembly_item_label: "",
        assembly_item_disabled: false,

        location_code: null,
        location_code_label: "",
        location_code_disabled: false,

        description: "",
        hts_code: "",

        quantity: 0,

        unit_cost: 0.00,
        unit_cost_disabled: false,

        total: 0.00,
        total_disabled: false,
    });

    const createEmptyLines = (count: number) => Array.from({ length: count }, () => makeEmptyLine());

    const loadDetail = async () => {

        if (!accessToken || !id) return;

        setLoading(true);

        setError(null);

        try {
            const data = await fetchPurchaseOrderLot(accessToken, id);

            // console.log('mode', mode, 'id', id, 'data', data)

            setHeader({
                purchase_order: data.purchase_order,
                purchase_order_label: data.purchase_order_display.number,

                number: data.number,

                status: data.status,

                date: data.date,

                estimated_inspection_date: data.estimated_inspection_date,

                expected_time_of_departure: data.expected_time_of_departure,

                expected_time_of_arrival: data.expected_time_of_arrival,

                expected_payment_date: data.expected_payment_date,

                estimated_freight_total: data.estimated_freight_total,

                estimated_tariff_total: data.estimated_tariff_total,

                port_of_loading: data.port_of_loading,

                port_of_delivery: data.port_of_delivery,

                destination_facility: data.destination_facility,

                actual_inspection_date: data.actual_inspection_date,

                actual_time_of_departure: data.actual_time_of_departure,

                actual_time_of_arrival: data.actual_time_of_arrival,

                actual_freight_total: data.actual_freight_total,

                actual_tariff_total: data.actual_tariff_total,

                bol_number: data.bol_number,

                container_size: data.container_size,
            });

            // Map and normalize line_items
            const lineItems = (data.lot_lines_display || []).map((line) => ({
                _uuid: uuidv4(),

                delete: false,

                id: line.id,

                type: line.line_type,

                purhcase_order_line: line.po_line_item,
                purhcase_order_line_label: line.po_line_item_display?.item_number,

                gl_account: line.gl_account_display?.id,
                gl_account_label: `${line.gl_account_display?.number} - ${line.gl_account_display?.display_name}`,

                item: line.item_display?.id,
                item_label: line.item_display?.number,

                assembly_item: line.assembly_item_display?.id,
                assembly_item_label: line.assembly_item_display?.number || line.po_line_item_display?.assembly_item_number,
                assembly_item_description: line.assembly_item_display?.display_name,

                location_code: line.location_code_display?.id,
                location_code_label: line.location_code_display?.code || line.po_line_item_display?.location_code,

                // location_code_disabled: line.gl_account_display == null ? false : true,
                // assembly_item_disabled: line.gl_account_display == null ? false : true,

                location_code_disabled: ["gl_account", "po_line"].includes(line.line_type),
                assembly_item_disabled: ["gl_account", "po_line"].includes(line.line_type),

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

    const setDeleteOnclick = (item, bool) => {
        handleSetLineItems(item._uuid, "delete", bool);
    }

    const setTypeOnChange = (item, item_type) => {
        handleSetLineItems(item._uuid, "type", item_type);

        handleSetLineItems(item._uuid, "purhcase_order_line", null);
        handleSetLineItems(item._uuid, "purhcase_order_line_label", "");
        handleSetLineItems(item._uuid, "purhcase_order_line_disabled", false);

        handleSetLineItems(item._uuid, "gl_account", null);
        handleSetLineItems(item._uuid, "gl_account_label", "");
        handleSetLineItems(item._uuid, "gl_account_disabled", false);

        handleSetLineItems(item._uuid, "item", null);
        handleSetLineItems(item._uuid, "item_label", "");
        handleSetLineItems(item._uuid, "item_disabled", false);


        handleSetLineItems(item._uuid, "description", "");

        handleSetLineItems(item._uuid, "quantity", 0);

        handleSetLineItems(item._uuid, "unit_cost", 0.00);
        handleSetLineItems(item._uuid, "unit_cost_disabled", false);


        if (item_type == 'gl_account') {
            handleSetLineItems(item._uuid, "assembly_item", null);
            handleSetLineItems(item._uuid, "assembly_item_label", "");
            handleSetLineItems(item._uuid, "assembly_item_disabled", true);


            handleSetLineItems(item._uuid, "location_code", null);
            handleSetLineItems(item._uuid, "location_code_label", "");
            handleSetLineItems(item._uuid, "location_code_disabled", true);
        }


        if (item_type == 'item') {
            handleSetLineItems(item._uuid, "assembly_item", null);
            handleSetLineItems(item._uuid, "assembly_item_label", "");
            handleSetLineItems(item._uuid, "assembly_item_disabled", false);


            handleSetLineItems(item._uuid, "location_code", null);
            handleSetLineItems(item._uuid, "location_code_label", "");
            handleSetLineItems(item._uuid, "location_code_disabled", false);
        }
    };

    const setGLAccountOnSelect = (item, opt) => {
        handleSetLineItems(item._uuid, "gl_account", opt.value);
        handleSetLineItems(item._uuid, "gl_account_label", opt.label);
        handleSetLineItems(item._uuid, "gl_account_disabled", false);

        handleSetLineItems(item._uuid, "description", "");
    }

    const setPurchaseOrderLineOnSelect = (item, opt) => {

        console.log('setPurchaseOrderLineOnSelect', item._uuid)

        handleSetLineItems(item._uuid, "purhcase_order_line", opt.value);
        handleSetLineItems(item._uuid, "purhcase_order_line_label", opt.number);

        handleSetLineItems(item._uuid, "assembly_item", opt.assembly_item_id);
        handleSetLineItems(item._uuid, "assembly_item_label", opt.assembly_item_number);
        handleSetLineItems(item._uuid, "assembly_item_disabled", true);


        handleSetLineItems(item._uuid, "location_code", opt.location_code_id);
        handleSetLineItems(item._uuid, "location_code_label", opt.location_code);
        handleSetLineItems(item._uuid, "location_code_disabled", true);

        handleSetLineItems(item._uuid, "description", opt.description);

        handleSetLineItems(item._uuid, "quantity", opt.remaining_quantity);

        handleSetLineItems(item._uuid, "unit_cost", opt.direct_unit_cost);
        handleSetLineItems(item._uuid, "unit_cost_disabled", true);
    };

    const setItemOnSelect = (item, opt) => {
        handleSetLineItems(item._uuid, "item", opt.value);
        handleSetLineItems(item._uuid, "item_label", opt.number);
        handleSetLineItems(item._uuid, "item_description", opt.display_name);
        handleSetLineItems(item._uuid, "assembly_item_disabled", opt.assembly_bom ? true : false);
        handleSetLineItems(item._uuid, "description", opt.display_name);
    }

    const setAssemblyItemOnSelect = (item, opt) => {
        handleSetLineItems(item._uuid, "assembly_item", opt.value);
        handleSetLineItems(item._uuid, "assembly_item_label", opt.number);



        if (item.item_description !== "") {
            handleSetLineItems(item._uuid, "description", `${item.item_description} (Component for ${opt.display_name} BOM)`);
        }
    }

    useEffect(() => {
        if (show && mode === "create") {

            // Clear all fields when opening "Create" mode
            setHeader({
                purchase_order: purchaseOrderId,
                purchase_order_label: purchaseOrderLabel,
                purchase_order_disabled: purchaseOrderId === null ? false : true,
                number: purchaseOrderId === null ? "" : `${purchaseOrderLabel}-${purchaseOrderLotTotal + 1}`,
                status: "planned",
                date: new Date().toISOString().slice(0, 10), // YYYY-MM-DD for <input type="date" />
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

            // console.log('handleSetLineItems',updated)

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
        const { valid, errors, cleanedPayload } = validatePurchaseOrderLot(payload);

        setValidationErrors(errors);

        if (!valid) {
            console.warn("❌ Validation failed:", errors);
            return;
        }

        console.log("✅ Purchase Order Lot payload:", cleanedPayload);

        // console.log("✅ Valid PO:", cleanedPayload);

        try {

            const result = mode == 'create' ? await createPurchaseOrderLot(accessToken, cleanedPayload) : await updatePurchaseOrderLot(accessToken, cleanedPayload, id)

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
        closeSearchModal,
        fetchOpenPurchaseOrdersPageFn,
        fetchVendorListPageFn,
        fetchUserListPageFn,
        fetchPaymentTermListPageFn,
        fetchItemListPageFn,
        fetchItemAssemblyBomListPageFn,
        fetchAccountListPageFn,
        fetchLocationCodeListPageFn,
        fetchAvailablePurchaseOrderLinePageFn,
        handleSave,
        handleSetLineItems,
        header,
        id,
        lineItems,
        mode,
        onHide,
        openSearchModal,
        purchaseOrderId,
        searchModal,
        setAssemblyItemOnSelect,
        setGLAccountOnSelect,
        setDeleteOnclick,
        setHeader,
        setItemOnSelect,
        setPurchaseOrderLineOnSelect,
        setTypeOnChange,
        show,
        totalAmount,
        validationErrors,
    };
}
