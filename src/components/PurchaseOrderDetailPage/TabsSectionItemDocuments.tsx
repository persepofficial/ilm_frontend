// purchase-order-bootstrap-ui/src/features/purcse_order/PurchaseOrderDetailPage/TabsSectionItemDocuments.tsx
"use client";

import React from "react";

export function TabsSectionItemDocuments() {
  return (
    <div className="p-4">
      <h6>Remarks</h6>
      <textarea
        className="form-control"
        rows={4}
        placeholder="Enter notes or remarks..."
      />
    </div>
  );
}
