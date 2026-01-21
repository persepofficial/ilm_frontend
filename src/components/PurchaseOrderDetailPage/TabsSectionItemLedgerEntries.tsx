// purchase-order-bootstrap-ui/src/features/purcse_order/PurchaseOrderDetailPage/TabsSectionItemLedgerEntries.tsx
"use client";

import React from "react";
import { Button } from "react-bootstrap";
import DataTable, { TableColumn } from "react-data-table-component";

type TabsSectionItemLedgerEntriesProps = {
  purchaseOrder: any;
  itemLedgerEntries: any[];
  itemLedgerColumns: TableColumn<any>[];
  itemLedgerLoading: boolean;
  onRecordActivity: () => void;
  vendorActionsDisabled: boolean;
};

export function TabsSectionItemLedgerEntries({
  purchaseOrder,
  itemLedgerEntries,
  itemLedgerColumns,
  itemLedgerLoading,
  onRecordActivity,
  vendorActionsDisabled,
}: TabsSectionItemLedgerEntriesProps) {
  return (
    <div className="p-3">
      {itemLedgerEntries.length > 0 ? (
        <DataTable
          columns={itemLedgerColumns}
          data={itemLedgerEntries}
          pagination
          highlightOnHover
          striped
          dense
          persistTableHead
          progressPending={itemLedgerLoading}
          noDataComponent="No item ledger entries found."
        />
      ) : (
        <div className="text-center text-muted">
          <p>No inventory activity yet.</p>
          <Button
            variant="primary"
            onClick={onRecordActivity}
            disabled={vendorActionsDisabled}
          >
            Record Activity
          </Button>
        </div>
      )}
    </div>
  );
}
