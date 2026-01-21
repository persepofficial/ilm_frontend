import { TableColumn } from "react-data-table-component";
import { Spinner, Form, Row, Col, Badge } from "react-bootstrap";
import { PurchaseOrderList } from "@/types";
import { StatusBadge } from "@/lib/statusUtils";

export const PurchaseOrderListColumns: TableColumn<PurchaseOrderList>[] = [
  {
    id: "order_date",
    name: "Order Date",
    selector: (row) =>
      row.order_date ? new Date(row.order_date).toLocaleDateString() : "—",
    sortable: true,
    width: "140px",
  },
  {
    id: "company_code",
    name: "Company",
    selector: (row) => row.company_code.code || "—",
    sortable: true,
    width: "120px",
    center: true,
  },
  {
    id: "number",
    name: "PO Number",
    selector: (row) => row.number,
    sortable: true,
    width: "220px",
    center: true,
  },
  {
    id: "status",
    name: "Status",
    selector: (row) => row.status,
    sortable: true,
    cell: (row) => {return (<StatusBadge status={row.status} />)},
    center: true,
  },
  {
    id: "vendor",
    name: "Vendor",
    selector: (row) => row.vendor?.display_name || "—",
    sortable: true,
    width: "320px",
  },
  {
    id: "payment_terms_code",
    name: "Payment Terms Code",
    selector: (row) => row.payment_terms?.code || "—",
    sortable: true,
    width: "320px",
  },
  {
    id: "vendor_country",
    name: "Country",
    selector: (row) => row.vendor?.country || "—",
    sortable: true,
    width: "150px",
    center: true,
  },
  {
    id: "total_amount",
    name: "Total Amount",
    selector: (row) => row.total_amount || 0,
    sortable: true,
    cell: (row) =>
      row.total_amount !== null && row.total_amount !== undefined
        ? `$${Number(row.total_amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
        : "$0.00",
    width: "220px",
    style: { justifyContent: "flex-end" },
  },
];
