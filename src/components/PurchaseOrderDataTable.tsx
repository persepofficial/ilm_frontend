"use client";

import React from "react";
import SimpleDataTable from "@/components/SimpleDataTable";
import type { ColumnConfig, FilterOption } from "@/components/TableControlModal";
import { TableColumn } from "react-data-table-component";

//
// 🔹 Types
//
type Vendor = {
  id: number;
  display_name: string;
};

type PurchaseOrder = {
  id: number;
  number: string;
  vendor?: Vendor | null;
  company_code?: { code: string; name?: string };
  status: string;
  posting_date?: string;
  order_date?: string;
  total_amount: string | number;
  estimated_freight_total?: string | number;
  estimated_tariff_total?: string | number;
  approved_remark?: string | null;
  created_by?: string;
};

//
// 🔹 Column Definitions
//
const baseColumns: TableColumn<PurchaseOrder>[] = [
  {
    id: "number",
    name: "PO Number",
    selector: (r) => r.number,
    sortable: true,
  },
  {
    id: "vendor",
    name: "Vendor",
    selector: (r) => r.vendor?.display_name || "—",
    sortable: true,
    wrap: true,
  },
  {
    id: "company_code",
    name: "Company",
    selector: (r) => r.company_code?.code || "—",
    sortable: true,
  },
  {
    id: "order_date",
    name: "Order Date",
    selector: (r) =>
      r.order_date ? new Date(r.order_date).toLocaleDateString() : "—",
    sortable: true,
  },
  {
    id: "status",
    name: "Status",
    selector: (r) =>
      r.status
        ? r.status.charAt(0).toUpperCase() + r.status.slice(1).toLowerCase()
        : "—",
    sortable: true,
  },
  {
    id: "total_amount",
    name: "Total Amount",
    selector: (r) => `$${Number(r.total_amount).toLocaleString()}`,
    sortable: true,
    style: { justifyContent: "flex-end" },
  },
];

//
// 🔹 Initial Column Config
//
const initialColumnsConfig: ColumnConfig[] = [
  { key: "number", label: "PO Number", visible: true },
  { key: "vendor", label: "Vendor", visible: true },
  { key: "company_code", label: "Company", visible: true },
  { key: "order_date", label: "Order Date", visible: true },
  { key: "status", label: "Status", visible: true },
  { key: "total_amount", label: "Total Amount", visible: true },
];

//
// 🔹 Filters
//
const filterConfig: FilterOption[] = [
  {
    key: "status",
    label: "Status",
    type: "enum",
    options: ["Draft", "Proposed", "Pending", "Approved", "Closed"],
  },
  {
    key: "vendor",
    label: "Vendor",
    type: "searchable",
  },
  {
    key: "company_code",
    label: "Company",
    type: "searchable",
  },
  {
    key: "order_date",
    label: "Order Date",
    type: "date",
  },
  {
    key: "total_amount",
    label: "Total Amount",
    type: "range",
    minPlaceholder: "Min $",
    maxPlaceholder: "Max $",
  },
];

//
// 🔹 Main Component
//
export default function PurchaseOrderDataTableComponent({
  data,
  totalRows,
  currentPage,
  onPageChange,
  onSearch,
  onFilter,
  onColumnsChange,
  loading,
  onSort,
}: {
  data: PurchaseOrder[];
  totalRows: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  onSearch: (query: string) => void;
  onFilter: (filters: Record<string, any>) => void;
  onColumnsChange: (cols: ColumnConfig[]) => void;
  loading?: boolean;
  onSort?: (sort: { field: string; direction: "asc" | "desc" }) => void;
}) {
  //
  // Modal + Column Config State
  //
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [columnsConfig, setColumnsConfig] =
    React.useState<ColumnConfig[]>(initialColumnsConfig);

  //
  // Sort State
  //
  const [sortFieldId, setSortFieldId] = React.useState<string | undefined>();
  const [sortDirection, setSortDirection] = React.useState<
    "asc" | "desc" | undefined
  >();

  //
  // Handle Column + Sort Updates
  //
  const handleSortChange = (id: string, dir: "asc" | "desc") => {
    setSortFieldId(id);
    setSortDirection(dir);
    onSort?.({ field: id, direction: dir });
  };

  const handleApplyColumns = (cols: ColumnConfig[]) => {
    setColumnsConfig(cols);
    onColumnsChange(cols);
  };

  //
  // Render
  //
  return (
    <SimpleDataTable<PurchaseOrder>
      columns={baseColumns}
      columnsConfig={columnsConfig}
      filterConfig={filterConfig}
      data={data}
      totalRows={totalRows}
      currentPage={currentPage}
      pageSize={20}
      loading={!!loading}
      onPageChange={onPageChange}
      onSearch={onSearch}
      onApplyFilters={onFilter}
      onApplyColumns={handleApplyColumns}
      isModalOpen={isModalOpen}
      onOpenModal={() => setIsModalOpen(true)}
      onCloseModal={() => setIsModalOpen(false)}
      actions={[
        {
          label: "New PO",
          onClick: () => console.log("🆕 Create PO clicked"),
          variant: "primary",
        },
        {
          label: "Export",
          onClick: () => console.log("⬇️ Exporting POs..."),
          variant: "outline-secondary",
        },
      ]}
      sortFieldId={sortFieldId}
      sortDirection={sortDirection}
      onSortChange={handleSortChange}
    />
  );
}
