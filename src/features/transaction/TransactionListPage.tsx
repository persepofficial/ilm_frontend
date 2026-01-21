// purchase-order-bootstrap-ui/src/features/transaction/TransactionListPage.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { Button, ButtonGroup, Dropdown, Spinner } from "react-bootstrap";
import DataTable, { TableColumn } from "react-data-table-component";
import { Eye, Pencil } from "lucide-react";

import PurchaseInvoiceCreateEditModal from "@/components/PurchaseInvoiceCreateEditModal";
import PurchaseCreditMemoCreateEditModal from "@/components/PurchaseCreditMemoCreateEditModal";
import VendorPaymentModal from "@/components/VendorPaymentModal";
import {
  fetchPurchaseInvoicePage,
  fetchPurchaseCreditMemoPage,
  fetchVendorPaymentPage,
} from "@/lib/services/transaction";

type TransactionRow = {
  id: number;
  type: "invoice" | "credit_memo" | "payment";
  type_label: string;
  reference_number: string;
  date?: string | null;
  due_date?: string | null;
  total_amount: number;
  paid_amount: number;
  open_balance: number;
  vendor?: { id: number; display_name?: string; number?: string } | null;
  company_code?: { id: number; code?: string; name?: string } | null;
  payment_terms?: { id: number; code?: string } | null;
};

export default function TransactionListPage() {
  const { data: session, status } = useSession();
  const accessToken = session?.accessToken as string | undefined;

  const [rows, setRows] = useState<TransactionRow[]>([]);
  const [loading, setLoading] = useState(false);

  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [invoiceModalId, setInvoiceModalId] = useState<number | null>(null);
  const [invoiceModalMode, setInvoiceModalMode] = useState<"create" | "edit">("create");

  const [showCreditModal, setShowCreditModal] = useState(false);
  const [creditModalId, setCreditModalId] = useState<number | null>(null);
  const [creditModalMode, setCreditModalMode] = useState<"create" | "edit">("create");

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentModalMode, setPaymentModalMode] = useState<"create" | "edit">("create");
  const [paymentModalId, setPaymentModalId] = useState<number | null>(null);
  const [paymentModalVendor, setPaymentModalVendor] = useState<{ id?: number; label?: string } | null>(null);

  const loadTransactions = async () => {
    if (!accessToken) return;
    setLoading(true);
    try {
      const [invoiceRes, creditRes, paymentRes] = await Promise.all([
        fetchPurchaseInvoicePage(accessToken, 1, 200),
        fetchPurchaseCreditMemoPage(accessToken, 1, 200),
        fetchVendorPaymentPage(accessToken, 1, 200),
      ]);

      const invoiceRows: TransactionRow[] = (invoiceRes.results || []).map((inv: any) => ({
        id: inv.id,
        type: "invoice",
        type_label: "Invoice",
        reference_number: inv.number,
        date: inv.invoice_date || inv.posting_date,
        due_date: inv.due_date,
        total_amount: Number(inv.total_amount_including_tax || 0),
        paid_amount: Number(inv.paid_amount || 0),
        open_balance: Number(inv.open_balance ?? inv.total_amount_including_tax ?? 0) - Number(inv.paid_amount || 0),
        vendor: inv.vendor || null,
        company_code: inv.company_code || null,
        payment_terms: inv.payment_terms || null,
      }));

      const creditRows: TransactionRow[] = (creditRes.results || []).map((cm: any) => ({
        id: cm.id,
        type: "credit_memo",
        type_label: "Credit Memo",
        reference_number: cm.number,
        date: cm.credit_memo_date || cm.posting_date,
        due_date: cm.due_date || cm.invoice?.due_date || null,
        total_amount: -Number(cm.total_amount_including_tax || 0),
        paid_amount: 0,
        open_balance: -Number(cm.total_amount_including_tax || 0),
        vendor: cm.vendor || cm.invoice?.vendor || null,
        company_code: cm.company_code || cm.invoice?.company_code || null,
        payment_terms: cm.payment_terms || cm.invoice?.payment_terms || null,
      }));

      const paymentRows: TransactionRow[] = (paymentRes.results || []).map((p: any) => ({
        id: p.id,
        type: "payment",
        type_label: "Payment",
        reference_number: p.document_number,
        date: p.posting_date,
        due_date: null,
        total_amount: Number(p.amount || 0),
        paid_amount: Number(p.amount || 0),
        open_balance: -Number(p.amount || 0),
        vendor: p.vendor || null,
        company_code: null,
        payment_terms: null,
      }));

      const combined = [...invoiceRows, ...creditRows, ...paymentRows].sort((a, b) => {
        const da = a.date || "";
        const db = b.date || "";
        return db.localeCompare(da);
      });

      setRows(combined);
    } catch (err) {
      console.error("Failed to load transactions", err);
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === "authenticated" && accessToken) {
      loadTransactions();
    }
  }, [status, accessToken]);

  const columns: TableColumn<TransactionRow>[] = useMemo(() => [
    {
      name: "Actions",
      width: "120px",
      cell: (row) => (
        <div className="text-center">
          <Button variant="link" className="p-0 text-decoration-none me-1" title="View" onClick={() => handleRowClick(row)}>
            <Eye size={16} />
          </Button>
          <span className="mx-1 text-muted">•</span>
          <Button variant="link" className="p-0 text-decoration-none" title="Edit" onClick={() => handleEdit(row)}>
            <Pencil size={16} />
          </Button>
        </div>
      ),
    },
    { name: "Date", selector: (row) => row.date || "", sortable: true, width: "140px" },
    { name: "Due Date", selector: (row) => row.due_date || "", sortable: true, width: "140px" },
    { name: "Transaction Type", selector: (row) => row.type_label, sortable: true },
    { name: "Ref Number", selector: (row) => row.reference_number || "", sortable: true },
    {
      name: "Total",
      selector: (row) => row.total_amount,
      sortable: true,
      cell: (row) => (
        <div className="text-center w-100">
          ${Number(row.total_amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>
      ),
      center: true,
    },
    {
      name: "Paid",
      selector: (row) => row.paid_amount,
      sortable: true,
      cell: (row) => (
        <div className="text-center w-100">
          ${Number(row.paid_amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>
      ),
      center: true,
    },
    {
      name: "Open Balance",
      selector: (row) => row.open_balance,
      sortable: true,
      cell: (row) => (
        <div className="text-center w-100">
          ${Number(row.open_balance || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>
      ),
      center: true,
    },
  ], []);

  const handleRowClick = (row: TransactionRow) => {
    handleEdit(row);
  };

  const handleEdit = (row: TransactionRow) => {
    if (row.type === "invoice") {
      setInvoiceModalMode("edit");
      setInvoiceModalId(row.id);
      setShowInvoiceModal(true);
    } else if (row.type === "credit_memo") {
      setCreditModalMode("edit");
      setCreditModalId(row.id);
      setShowCreditModal(true);
    } else {
      setPaymentModalMode("edit");
      setPaymentModalId(row.id);
      setPaymentModalVendor(row.vendor ? { id: row.vendor.id, label: `${row.vendor.number || ""} - ${row.vendor.display_name || ""}` } : null);
      setShowPaymentModal(true);
    }
  };

  return (
    <>
      <div className="container-fluid py-3">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h2 className="fw-semibold mb-1">Transactions</h2>
            <div className="text-muted">View and manage all invoices, credit memos, and payments.</div>
          </div>
          <Dropdown as={ButtonGroup}>
            <Button variant="primary" onClick={() => { setInvoiceModalMode("create"); setInvoiceModalId(null); setShowInvoiceModal(true); }}>
              + Create Transaction
            </Button>
            <Dropdown.Toggle split variant="primary" id="txn-create-dropdown" />
            <Dropdown.Menu align="end">
              <Dropdown.Item onClick={() => { setInvoiceModalMode("create"); setInvoiceModalId(null); setShowInvoiceModal(true); }}>Create Purchase Invoice</Dropdown.Item>
              <Dropdown.Item onClick={() => { setCreditModalMode("create"); setCreditModalId(null); setShowCreditModal(true); }}>Create Purchase Credit Memo</Dropdown.Item>
              <Dropdown.Item onClick={() => { setPaymentModalMode("create"); setPaymentModalId(null); setPaymentModalVendor(null); setShowPaymentModal(true); }}>Create Vendor Payment</Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
        </div>

        <DataTable
          columns={columns}
          data={rows}
          progressPending={loading || status === "loading"}
          progressComponent={<Spinner animation="border" />}
          pagination
          highlightOnHover
          striped
          dense
          pointerOnHover
          onRowClicked={handleRowClick}
        />
      </div>

      <PurchaseInvoiceCreateEditModal
        show={showInvoiceModal}
        onHide={() => setShowInvoiceModal(false)}
        mode={invoiceModalMode}
        id={invoiceModalId}
        onSaved={() => { setShowInvoiceModal(false); loadTransactions(); }}
      />

      <PurchaseCreditMemoCreateEditModal
        show={showCreditModal}
        onHide={() => setShowCreditModal(false)}
        mode={creditModalMode}
        id={creditModalId}
        onSaved={() => { setShowCreditModal(false); loadTransactions(); }}
      />

      <VendorPaymentModal
        show={showPaymentModal}
        onHide={() => setShowPaymentModal(false)}
        onSaved={() => { setShowPaymentModal(false); loadTransactions(); }}
        vendorId={paymentModalVendor?.id ?? null}
        vendorLabel={paymentModalVendor?.label ?? ""}
        mode={paymentModalMode}
        id={paymentModalId}
      />
    </>
  );
}
