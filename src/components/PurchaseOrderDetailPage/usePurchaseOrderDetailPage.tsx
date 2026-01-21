// purchase-order-bootstrap-ui/src/features/purcse_order/PurchaseOrderDetailPage/usePurchaseOrderDetailPage.tsx
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { deletePurchaseOrder, fetchPurchaseOrderDetail, updatePurchaseOrder } from "@/lib/services/purchase_order";
import { TableColumn } from "react-data-table-component";
import { Button } from "react-bootstrap";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { deletePurchaseCreditMemo, deletePurchaseInvoice, deleteVendorPayment } from "@/lib/services/transaction";
import { deletePurchaseOrderLot } from "@/lib/services/purchase_order";
import { apiFetch } from "@/lib/api";
import { API_ENDPOINTS } from "@/lib/api_endpoints";

export function usePurchaseOrderDetailPage({ }: any = {}) {
  const { data: session } = useSession();
  const accessToken = session?.accessToken;
  const router = useRouter();
  const params = useParams();
  const id = params?.id ? String(params.id) : undefined;

  const [purchaseOrder, setPurchaseOrder] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("details");
  const [showPurchaseOrderCreateEditModal, setShowPurchaseOrderCreateEditModal] = useState(false);
  const [showPurchaseOrderLotCreateEditModal, setShowPurchaseOrderLotCreateEditModal] = useState(false);
  const [purchaseOrderLotCreateEditModalMode, setPurchaseOrderLotCreateEditModalMode] = useState("create");
  const [purchaseOrderLotCreateEditModalId, setPurchaseOrderLotCreateEditModalId] = useState(null);
  const [showPurchaseInvoiceCreateEditModal, setShowPurchaseInvoiceCreateEditModal] = useState(false);
  const [purchaseInvoiceCreateEditModalId, setPurchaseInvoiceCreateEditModalId] = useState(null);
  const [purchaseInvoiceCreateEditModalMode, setPurchaseInvoiceCreateEditModalMode] = useState("create");
  const [showPurchaseCreditMemoCreateEditModal, setShowPurchaseCreditMemoCreateEditModal] = useState(false);
  const [purchaseCreditMemoCreateEditModalId, setPurchaseCreditMemoCreateEditModalId] = useState(null);
  const [purchaseCreditMemoCreateEditModalMode, setPurchaseCreditMemoCreateEditModalMode] = useState<"create" | "edit">("create");
  const [showVendorPaymentModal, setShowVendorPaymentModal] = useState(false);
  const [vendorPaymentModalMode, setVendorPaymentModalMode] = useState<"create" | "edit">("create");
  const [vendorPaymentModalId, setVendorPaymentModalId] = useState<number | null>(null);
  const [showItemLedgerModal, setShowItemLedgerModal] = useState(false);
  const [itemLedgerModalMode, setItemLedgerModalMode] = useState<"create" | "edit">("create");
  const [itemLedgerModalId, setItemLedgerModalId] = useState<number | null>(null);

  const [itemLedgerEntries, setItemLedgerEntries] = useState<any[]>([]);
  const [itemLedgerLoading, setItemLedgerLoading] = useState<boolean>(false);

  const loadDetail = async () => {
    if (!accessToken || !id) return;
    setLoading(true);
    setError(null);

    try {
      const data = await fetchPurchaseOrderDetail(accessToken, id);
      setPurchaseOrder(data);
    } catch (err: any) {
      console.error("Failed to fetch purchase order:", err);
      setError(err.message || "Failed to load purchase order details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
  }, [accessToken, id]);

  const handleDeleteLot = async (lotId: number | string) => {
    if (!accessToken || !lotId) return;
    try {
      await deletePurchaseOrderLot(accessToken, lotId);
      await loadDetail();
    } catch (err) {
      console.error("Failed to delete lot", err);
    }
  };

  const handleDeleteTransaction = async (transactionId: number | string, type: string) => {
    if (!accessToken || !transactionId) return;
    try {
      if (type === "credit_memo") {
        await deletePurchaseCreditMemo(accessToken, transactionId);
      } else if (type === "payment") {
        await deleteVendorPayment(accessToken, transactionId);
      } else {
        await deletePurchaseInvoice(accessToken, transactionId);
      }
      await loadDetail();
    } catch (err) {
      console.error("Failed to delete transaction", err);
    }
  };

  const totalPaid = useMemo(() => {
    const transactions = purchaseOrder?.transactions || [];
    return transactions.reduce((sum, t) => {
      if (t?.type === "payment") {
        return sum + Number(t.total_amount || 0);
      }
      return sum;
    }, 0);
  }, [purchaseOrder?.transactions]);

  const totalInvoiced = useMemo(() => {
    const transactions = purchaseOrder?.transactions || [];
    return transactions.reduce((sum, t) => {
      if (t?.type === "invoice") {
        return sum + Number(t.total_amount || 0);
      }
      return sum;
    }, 0);
  }, [purchaseOrder?.transactions]);

  const totalCreditMemos = useMemo(() => {
    const transactions = purchaseOrder?.transactions || [];
    return transactions.reduce((sum, t) => {
      if (t?.type === "credit_memo") {
        return sum + Number(t.total_amount || 0);
      }
      return sum;
    }, 0);
  }, [purchaseOrder?.transactions]);

  const loadItemLedgerEntries = useCallback(async () => {
    if (!accessToken || !purchaseOrder?.vendor?.id) return;
    setItemLedgerLoading(true);
    try {
      const url = `${API_ENDPOINTS.ITEM_LEDGER_ENTRY}?vendor_id=${purchaseOrder.vendor.id}`;
      const data = await apiFetch(url, accessToken, { method: "GET" });
      setItemLedgerEntries(data?.results || []);
    } catch (err) {
      console.error("Failed to load item ledger entries", err);
    } finally {
      setItemLedgerLoading(false);
    }
  }, [accessToken, purchaseOrder?.vendor?.id]);

  useEffect(() => {
    loadItemLedgerEntries();
  }, [purchaseOrder?.vendor?.id, loadItemLedgerEntries]);

  const handleDeleteItemLedgerEntry = useCallback(
    async (itemLedgerId: number | string) => {
      if (!accessToken || !itemLedgerId) return;
      try {
        await apiFetch(`${API_ENDPOINTS.ITEM_LEDGER_ENTRY}${itemLedgerId}/`, accessToken, { method: "DELETE" });
        await loadDetail();
        await loadItemLedgerEntries();
      } catch (err) {
        console.error("Failed to delete ledger entry", err);
      }
    },
    [accessToken, loadDetail, loadItemLedgerEntries]
  );

  const calculateItemLedgerEntryAmount = (entry: any) =>
    (entry?.lines || []).reduce(
      (sum, line) =>
        sum +
        Number(line?.quantity || 0) * Number(line?.direct_unit_cost || 0),
      0
    );

  const calculateItemLedgerEntryQuantity = (entry: any) =>
    (entry?.lines || []).reduce((sum, line) => sum + Number(line?.quantity || 0), 0);

  const itemLedgerColumns: TableColumn<any>[] = [
    {
      name: "Actions",
      cell: (row) => (
        <div className="text-center">
          <Button
            variant="link"
            className="p-0 text-decoration-none me-1"
            title="Edit Item Ledger Entry"
            onClick={() => {
              setItemLedgerModalMode("edit");
              setItemLedgerModalId(row.id);
              setShowItemLedgerModal(true);
            }}
          >
            <Pencil size={16} />
          </Button>
          <span className="mx-1 text-muted">•</span>
          <Button
            variant="link"
            className="p-0 text-decoration-none"
            title="Delete Item Ledger Entry"
            onClick={() => handleDeleteItemLedgerEntry(row.id)}
          >
            <Trash2 size={16} />
          </Button>
        </div>
      ),
      width: "110px",
    },
    { name: "Posting Date", selector: (row) => row.posting_date || "", sortable: true },
    {
      name: "Entry Type",
      selector: (row) => row.entry_type_display || row.entry_type || "",
      sortable: true,
    },
    {
      name: "Notes",
      selector: (row) => row.notes || "",
      wrap: true,
    },
    {
      name: "Quantity",
      selector: (row) => calculateItemLedgerEntryQuantity(row),
      cell: (row) => {
        const quantity = calculateItemLedgerEntryQuantity(row);
        return Number(quantity || 0).toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });
      },
      sortable: true,
      style: { justifyContent: "flex-end" },
    },
    {
      name: "Amount",
      selector: (row) => calculateItemLedgerEntryAmount(row),
      cell: (row) => {
        const amount = calculateItemLedgerEntryAmount(row);
        return `$${Number(amount || 0).toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`;
      },
      sortable: true,
      style: { justifyContent: "flex-end" },
    },
  ];

  const lotColumns: TableColumn<any>[] = [
    {
      name: "Actions",
      cell: (row) => (
        <div className="text-center">
          <Button variant="link" className="p-0 text-decoration-none me-1" title="View Lot" disabled>
            <Eye size={16} />
          </Button>
          <span className="mx-1 text-muted">•</span>
          <Button variant="link" className="p-0 text-decoration-none" title="Edit Lot" onClick={() => {
            setPurchaseOrderLotCreateEditModalMode('edit');
            setPurchaseOrderLotCreateEditModalId(row.id)
            setShowPurchaseOrderLotCreateEditModal(true)
          }}>
            <Pencil size={16} />
          </Button>
          <span className="mx-1 text-muted">•</span>
          <Button variant="link" className="p-0 text-decoration-none" title="Delete Lot" onClick={() => handleDeleteLot(row.id)}>
            <Trash2 size={16} />
          </Button>
        </div>
      ),
      width: "140px",
    },
    { name: "Lot Number", selector: (row) => row.number || "—", sortable: true, width: "200px" },
    {
      name: "Status",
      selector: (row) => row.status || "—",
      sortable: true,
      cell: (row) => <span className="text-capitalize">{row.status || "—"}</span>,
      width: "180px",
    },
    { name: "Date", selector: (row) => row.date || "", sortable: true, width: "140px" },
    {
      name: "Total Amount",
      selector: (row) =>
        Number(row.total_amount || 0).toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }),
      sortable: true,
      width: "140px",
      style: { justifyContent: "flex-end" },
    },
    { name: "Port of Loading", selector: (row) => row.port_of_loading || "", sortable: true },
    { name: "Port of Delivery", selector: (row) => row.port_of_delivery || "", sortable: true },
    { name: "Destination Facility", selector: (row) => row.destination_facility || "", sortable: true },
    { name: "Container Size", selector: (row) => row.container_size || "", sortable: true, width: "140px" },
    { name: "BOL/PRO Number", selector: (row) => row.bol_number || "", sortable: true, width: "200px" },
    { name: "Estimated Inspection Date", selector: (row) => row.estimated_inspection_date || "", sortable: true },
    { name: "Estimated Time of Departure", selector: (row) => row.expected_time_of_departure || "", sortable: true },
    { name: "Estimated Time of Arrival", selector: (row) => row.expected_time_of_arrival || "", sortable: true },
    { name: "Estimated Freight", selector: (row) => String(row.estimated_freight_total ?? ""), sortable: true },
    { name: "Estimated Tariff", selector: (row) => String(row.estimated_tariff_total ?? ""), sortable: true },
    { name: "Remarks", selector: (row) => row.remarks || "", width: "400px" },
  ];

  const transactionColumns: TableColumn<any>[] = [
    {
      name: "Actions",
      cell: (row) => (
        <div className="text-center">
          <Button variant="link" className="p-0 text-decoration-none me-1" title="View Lot" disabled>
            <Eye size={16} />
          </Button>
          <span className="mx-1 text-muted">•</span>
          <Button variant="link" className="p-0 text-decoration-none" title="Edit Transaction" onClick={() => {
            if (row.type === "credit_memo") {
              setShowPurchaseCreditMemoCreateEditModal(true);
              setPurchaseCreditMemoCreateEditModalId(row.ref_id);
              setPurchaseCreditMemoCreateEditModalMode('edit');
            } else if (row.type === "payment") {
              setVendorPaymentModalMode("edit");
              setVendorPaymentModalId(row.ref_id);
              setShowVendorPaymentModal(true);
            } else {
              setShowPurchaseInvoiceCreateEditModal(true);
              setPurchaseInvoiceCreateEditModalId(row.ref_id);
              setPurchaseInvoiceCreateEditModalMode('edit');
            }
          }}>
            <Pencil size={16} />
          </Button>
          <span className="mx-1 text-muted">•</span>
          <Button
            variant="link"
            className="p-0 text-decoration-none"
            title="Delete Transaction"
            onClick={() => handleDeleteTransaction(row.ref_id, row.type)}
          >
            <Trash2 size={16} />
          </Button>
        </div>
      ),
      width: "140px",
    },
    { name: "Date", selector: (row) => row.date || "", sortable: true, width: "140px" },
    { name: "Due Date", selector: (row) => row.due_date || "", sortable: true, width: "140px" },
    { name: "Transaction Type", selector: (row) => row.type_label || row.type || "", sortable: true },
    { name: "Ref Number", selector: (row) => row.reference_number || "", sortable: true },
    {
      name: "Total",
      selector: (row) => row.total_amount || "",
      cell: (row) =>
        row.total_amount !== null && row.total_amount !== undefined
          ? `$${Number(row.total_amount).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`
          : "$0.00",
      sortable: true,
      style: { justifyContent: "center", textAlign: "center" },
    },
    {
      name: "Paid",
      selector: (row) => row.paid_amount || 0,
      cell: (row) =>
        row.paid_amount !== null && row.paid_amount !== undefined
          ? `$${Number(row.paid_amount).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`
          : "$0.00",
      sortable: true,
      style: { justifyContent: "center", textAlign: "center" },
    },
    {
      name: "Open Balance",
      selector: (row) => row.open_balance || 0,
      cell: (row) =>
        row.open_balance !== null && row.open_balance !== undefined
          ? `$${Number(row.open_balance).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`
          : "$0.00",
      sortable: true,
      style: { justifyContent: "center", textAlign: "center" },
    },
  ];

  const vendorActionsDisabled = ['draft', 'proposed', 'pending', 'rejected', 'closed'].includes(purchaseOrder?.status) ||
    purchaseOrder?.vendor === null;

  const isApproveDisabled = purchaseOrder?.status === "approved";

  const handleBack = () => {
    router.push("/purchase-orders");
  };

  const handleSelectTab = (key: string | null) => {
    setActiveTab(key || "details");
  };

  const handleOpenPurchaseOrderEdit = () => {
    setShowPurchaseOrderCreateEditModal(true);
  };

  const handleOpenPurchaseOrderLotCreate = () => {
    setShowPurchaseOrderLotCreateEditModal(true);
    setPurchaseOrderLotCreateEditModalId(null);
    setPurchaseOrderLotCreateEditModalMode('create');
  };

  const handleHidePurchaseOrderLotCreateEditModal = () => {
    setShowPurchaseOrderLotCreateEditModal(false);
  };

  const handleOpenPurchaseInvoiceCreate = () => {
    setShowPurchaseInvoiceCreateEditModal(true);
    setPurchaseInvoiceCreateEditModalId(null);
    setPurchaseInvoiceCreateEditModalMode('create');
  };

  const handleHidePurchaseInvoiceCreateEditModal = () => {
    setShowPurchaseInvoiceCreateEditModal(false);
  };

  const handleOpenPurchaseCreditMemoCreate = () => {
    setShowPurchaseCreditMemoCreateEditModal(true);
    setPurchaseCreditMemoCreateEditModalId(null);
    setPurchaseCreditMemoCreateEditModalMode('create');
  };

  const handleHidePurchaseCreditMemoCreateEditModal = () => {
    setShowPurchaseCreditMemoCreateEditModal(false);
  };

  const handleOpenVendorPaymentCreate = () => {
    setVendorPaymentModalMode("create");
    setVendorPaymentModalId(null);
    setShowVendorPaymentModal(true);
  };

  const handleHideVendorPaymentModal = () => {
    setShowVendorPaymentModal(false);
  };

  const handleOpenItemLedgerCreate = () => {
    setItemLedgerModalMode("create");
    setItemLedgerModalId(null);
    setShowItemLedgerModal(true);
  };

  const handleHideItemLedgerModal = () => {
    setShowItemLedgerModal(false);
  };

  const handleApprovePurchaseOrder = async () => {
    if (!accessToken || !purchaseOrder?.id || isApproveDisabled) return;
    try {
      await updatePurchaseOrder(accessToken, { status: "approved" }, purchaseOrder.id);
      await loadDetail();
    } catch (err) {
      console.error("Failed to approve purchase order", err);
    }
  };

  const handleHidePurchaseOrderCreateEditModal = () => {
    setShowPurchaseOrderCreateEditModal(false);
  };

  const handlePurchaseOrderSaved = () => {
    loadDetail();
  };

  const handlePurchaseOrderLotSaved = () => {
    loadDetail();
  };

  const handleTransactionSaved = () => {
    loadDetail();
  };

  const handleItemLedgerSaved = () => {
    loadDetail();
    loadItemLedgerEntries();
  };

  const handleDeletePurchaseOrder = async () => {
    if (!accessToken || !purchaseOrder?.id) return;
    const confirmed = window.confirm("Are you sure you want to delete this purchase order?");
    if (!confirmed) return;

    try {
      setLoading(true);
      setError(null);
      await deletePurchaseOrder(accessToken, purchaseOrder.id);
      router.push("/purchase-orders");
    } catch (err: any) {
      console.error("Failed to delete purchase order", err);
      setError(err?.message || "Failed to delete purchase order");
    } finally {
      setLoading(false);
    }
  };

  return {
    purchaseOrder,
    loading,
    error,
    activeTab,
    setActiveTab,
    showPurchaseOrderCreateEditModal,
    setShowPurchaseOrderCreateEditModal,
    purchaseOrderLotCreateEditModalMode,
    setPurchaseOrderLotCreateEditModalMode,
    purchaseOrderLotCreateEditModalId,
    setPurchaseOrderLotCreateEditModalId,
    showPurchaseOrderLotCreateEditModal,
    setShowPurchaseOrderLotCreateEditModal,
    lotColumns,
    transactionColumns,
    showPurchaseInvoiceCreateEditModal,
    setShowPurchaseInvoiceCreateEditModal,
    purchaseInvoiceCreateEditModalId,
    setPurchaseInvoiceCreateEditModalId,
    setPurchaseInvoiceCreateEditModalMode,
    purchaseInvoiceCreateEditModalMode,
    showPurchaseCreditMemoCreateEditModal,
    setShowPurchaseCreditMemoCreateEditModal,
    purchaseCreditMemoCreateEditModalId,
    setPurchaseCreditMemoCreateEditModalId,
    purchaseCreditMemoCreateEditModalMode,
    setPurchaseCreditMemoCreateEditModalMode,
    showVendorPaymentModal,
    setShowVendorPaymentModal,
    vendorPaymentModalMode,
    setVendorPaymentModalMode,
    vendorPaymentModalId,
    setVendorPaymentModalId,
    showItemLedgerModal,
    setShowItemLedgerModal,
    itemLedgerModalMode,
    setItemLedgerModalMode,
    itemLedgerModalId,
    setItemLedgerModalId,
    totalPaid,
    totalInvoiced,
    totalCreditMemos,
    itemLedgerEntries,
    itemLedgerLoading,
    itemLedgerColumns,
    vendorActionsDisabled,
    handleBack,
    handleSelectTab,
    handleOpenPurchaseOrderEdit,
    handleOpenPurchaseOrderLotCreate,
    handleHidePurchaseOrderLotCreateEditModal,
    handleOpenPurchaseInvoiceCreate,
    handleHidePurchaseInvoiceCreateEditModal,
    handleOpenPurchaseCreditMemoCreate,
    handleHidePurchaseCreditMemoCreateEditModal,
    handleOpenVendorPaymentCreate,
    handleHideVendorPaymentModal,
    handleOpenItemLedgerCreate,
    handleHideItemLedgerModal,
    handleHidePurchaseOrderCreateEditModal,
    handlePurchaseOrderSaved,
    handlePurchaseOrderLotSaved,
    handleTransactionSaved,
    handleItemLedgerSaved,
    handleApprovePurchaseOrder,
    isApproveDisabled,
    handleDeletePurchaseOrder,
  };
}
