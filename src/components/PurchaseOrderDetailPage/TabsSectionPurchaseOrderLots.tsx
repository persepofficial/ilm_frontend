// purchase-order-bootstrap-ui/src/features/purcse_order/PurchaseOrderDetailPage/TabsSectionPurchaseOrderLots.tsx
"use client";

import React from "react";
import { Button } from "react-bootstrap";
import DataTable, { TableColumn } from "react-data-table-component";

type TabsSectionPurchaseOrderLotsProps = {
  purchaseOrder: any;
  lotColumns: TableColumn<any>[];
  onCreatePurchaseOrderLot: () => void;
  vendorActionsDisabled: boolean;
};

export function TabsSectionPurchaseOrderLots({
  purchaseOrder,
  lotColumns,
  onCreatePurchaseOrderLot,
  vendorActionsDisabled,
}: TabsSectionPurchaseOrderLotsProps) {
  return (
    <>
      {purchaseOrder?.lots.length > 0 ? (
        <>
          {/* <div className="d-flex justify-content-between align-items-center mb-2">
            <StaticFilterInput placeholder="Search lots..." />
          </div> */}
          <DataTable
            columns={lotColumns}
            data={purchaseOrder?.lots}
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
          <p>No Purchase Order Lots yet.</p>
          <Button variant="primary" onClick={onCreatePurchaseOrderLot}
            disabled={vendorActionsDisabled}>Create New</Button>
        </div>
      )}
    </>
  );
}
