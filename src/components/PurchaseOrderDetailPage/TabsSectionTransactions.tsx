// purchase-order-bootstrap-ui/src/features/purcse_order/PurchaseOrderDetailPage/TabsSectionTransactions.tsx
"use client";

import React from "react";
import { Button } from "react-bootstrap";
import DataTable, { TableColumn } from "react-data-table-component";

type TabsSectionTransactionsProps = {
  purchaseOrder: any;
  transactionColumns: TableColumn<any>[];
  onAddTransaction: () => void;
};

export function TabsSectionTransactions({
  purchaseOrder,
  transactionColumns,
  onAddTransaction,
}: TabsSectionTransactionsProps) {
  return (
    <>
      {purchaseOrder?.transactions.length > 0 ? (
        <>
          <DataTable
            columns={transactionColumns}
            data={purchaseOrder?.transactions}
            pagination
            highlightOnHover
            striped
            dense
            persistTableHead
            noDataComponent="No purchase order lots found."
          />
        </>
      ) : (
        <div className="p-4 text-center text-muted">
          <p>No transactions yet.</p>
          <Button
            variant="primary"
            onClick={onAddTransaction}
          >
            Add First
          </Button>
        </div>
      )}
    </>
  );
}
