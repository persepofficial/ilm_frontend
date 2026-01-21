// purchase-order-bootstrap-ui/src/app/(portal)/inventory-transactions/page.tsx
"use client";

import React, { useEffect, useState } from "react";
import DataTable, { TableColumn } from "react-data-table-component";
import { Spinner, Form, Row, Col, Badge } from "react-bootstrap";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import PurchaseOrderLotCreateEditModal from "../../../components/PurchaseOrderLotCreateEditModal";

const ENDPOINT = "/purchase-orders/lots/";

type PurchaseOrder = {
  id: number;
  number: string;
  vendor_name: string;
  company_code: string;
  status: string;
  date?: string;
  posting_date?: string;
  total_amount?: number | string;
  payment_terms_code: string;
  vendor_country: string;
};

export default function PurchaseOrderLotPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const accessToken = session?.accessToken as string | undefined;
  const [data, setData] = useState<PurchaseOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalRows, setTotalRows] = useState(0);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [sortField, setSortField] = useState("number");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [search, setSearch] = useState("");

  const [showModal, setShowModal] = useState(false);

  const fetchPurchaseOrderLots = async (
    pageNumber = 1,
    pageSize = 10,
    sortField?: string,
    sortDir?: string,
    searchQuery?: string
  ) => {
    if (!accessToken) return;
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: pageNumber.toString(),
        page_size: pageSize.toString(),
      });
      if (sortField) params.append("ordering", sortDir === "desc" ? `-${sortField}` : sortField);
      if (searchQuery) params.append("search", searchQuery);

      const json = await apiFetch(`${ENDPOINT}?${params.toString()}`, accessToken);
      setData(json.results || json.data || []);
      setTotalRows(json.count || json.total || 0);
    } catch (err) {
      console.error("❌ Failed to load purchase orders:", err);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === "authenticated" && accessToken) {
      fetchPurchaseOrderLots(page, perPage, sortField, sortDirection, search);
    }
  }, [status, accessToken, page, perPage, sortField, sortDirection, search]);

  const columns: TableColumn<PurchaseOrder>[] = [
    {
      id: "order_date",
      name: "Date",
      selector: (row) =>
        row.date ? new Date(row.date).toLocaleDateString() : "—",
      sortable: true,
      width: "140px",
    },
    {
      id: "company_code",
      name: "Company",
      selector: (row) => row.company_code || "—",
      sortable: true,
      width: "120px",
    },
    {
      id: "number",
      name: "Lot Number",
      selector: (row) => row.number,
      sortable: true,
      width: "220px",
    },
    {
      id: "status",
      name: "Status",
      selector: (row) => row.status,
      sortable: true,
      cell: (row) => {
        const variantMap: Record<string, string> = {
          draft: "secondary",
          proposed: "info",
          pending: "warning",
          approved: "success",
          rejected: "danger",
          closed: "dark",
          open: "primary",
        };
        const variant = variantMap[row.status?.toLowerCase()] || "secondary";
        return <Badge bg={variant}>{row.status}</Badge>;
      },
    },
    {
      id: "vendor",
      name: "Vendor",
      selector: (row) => row.vendor_name || "—",
      sortable: true,
      width: "320px",
    },
    {
      id: "payment_terms_code",
      name: "Payment Terms Code",
      selector: (row) => row.payment_terms_code || 0,
      sortable: true,
      width: "320px",
    },
    {
      id: "vendor_country",
      name: "Country",
      selector: (row) => row.vendor_country || 0,
      sortable: true,
      width: "120px",
      // style: { textAlign: "center" },
    },
    {
      id: "total_amount",
      name: "Total Amount",
      selector: (row) => row.total_amount || 0,
      sortable: true,
      // style: { textAlign: "right" },
      cell: (row) =>
        row.total_amount !== null && row.total_amount !== undefined
          ? `$${Number(row.total_amount).toLocaleString()}`
          : "$0",
      width: "220px",
    },
  ];

  return (
    <>
      <div className="container-fluid py-3">
        <h2 className="fw-semibold mb-2">Inventory Transactions</h2>
        <p className="text-muted mb-4">View, filter, and manage all purchase orders.</p>

        <Row className="align-items-center mb-3 pb-2 border-bottom">
          <Col md="6">
            <Form.Control
              type="text"
              placeholder="Search by PO number, vendor, or company..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </Col>

          <Col md="6" className="text-end">
            <button className="btn btn-primary fw-semibold px-4" onClick={() => setShowModal(true)}>
              + Add New
            </button>
          </Col>
        </Row>

        <DataTable
          columns={columns}
          data={data}
          progressPending={loading || status === "loading"}
          progressComponent={<Spinner animation="border" />}
          pagination
          paginationServer
          paginationTotalRows={totalRows}
          paginationPerPage={perPage}
          onChangePage={(p) => setPage(p)}
          onChangeRowsPerPage={(newPerPage, newPage) => {
            setPerPage(newPerPage);
            setPage(newPage);
          }}
          sortServer
          onSort={(column, sortDirection) => {
            const field = (column.id || column.selector)?.toString();
            if (field) {
              setSortField(field);
              setSortDirection(sortDirection as "asc" | "desc");
            }
          }}
          highlightOnHover
          striped
          dense
          pointerOnHover
          onRowClicked={(row) => {
            if (row.id) {
              router.prefetch(`/purchase-orders/${row.id}`);
              router.push(`/purchase-orders/${row.id}`);
            }
          }}
        />
      </div>

      <PurchaseOrderLotCreateEditModal
        show={showModal}
        onHide={() => setShowModal(false)}
        mode="create"
        purchaseOrderId={null}
        purchaseOrderLotId={null}
        onSaved={() => fetchPurchaseOrderLots(page, perPage, sortField, sortDirection, search)}
      />
    </>
  );
}
