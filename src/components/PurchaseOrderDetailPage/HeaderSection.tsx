// purchase-order-bootstrap-ui/src/features/purcse_order/PurchaseOrderDetailPage/HeaderSection.tsx
"use client";

import React from "react";
import { Card, Button, ButtonGroup, DropdownButton, Dropdown } from "react-bootstrap";
import { StatusBadge } from "@/lib/statusUtils";

type HeaderSectionProps = {
  purchaseOrder: any;
  vendorActionsDisabled: boolean;
  onBack: () => void;
  onEditPurchaseOrder: () => void;
  onCreatePurchaseOrderLot: () => void;
  onCreatePurchaseInvoice: () => void;
  onCreatePurchaseCreditMemo: () => void;
  onCreateVendorPayment: () => void;
  onCreateItemLedgerEntry: () => void;
  onApprovePurchaseOrder: () => void;
  isApproveDisabled: boolean;
  onDeletePurchaseOrder: () => void;
};

export function HeaderSection({
  purchaseOrder,
  vendorActionsDisabled,
  onBack,
  onEditPurchaseOrder,
  onCreatePurchaseOrderLot,
  onCreatePurchaseInvoice,
  onCreatePurchaseCreditMemo,
  onCreateVendorPayment,
  onCreateItemLedgerEntry,
  onApprovePurchaseOrder,
  isApproveDisabled,
  onDeletePurchaseOrder,
}: HeaderSectionProps) {
  return (
    <Card.Header className="border-bottom py-3 px-4 d-flex justify-content-between align-items-center">
      <div>
        <h5 className="fw-semibold mb-1">
          Purchase Order <span className="text-muted">#{purchaseOrder?.number}</span>
        </h5>
        <div>
          <span className="text-secondary">
            {purchaseOrder?.vendor?.display_name || purchaseOrder?.vendor?.name || "Unknown Vendor"} •{" "}
          </span>
          <StatusBadge status={purchaseOrder?.status} />
        </div>
      </div>

      <ButtonGroup size="sm">
        <Button variant="primary" onClick={onBack}>
          ← Back
        </Button>

        <DropdownButton
          as={ButtonGroup}
          title="More Actions"
          variant="primary"
          id="dropdown-actions"
          align="end"
        >
          <Dropdown.Item onClick={onEditPurchaseOrder}>Edit Purchase Order</Dropdown.Item>
          <Dropdown.Item onClick={onDeletePurchaseOrder}>Delete Purchase Order</Dropdown.Item>
          <Dropdown.Divider />
          <Dropdown.Item>Send for Approval</Dropdown.Item>
          <Dropdown.Item
            onClick={onApprovePurchaseOrder}
            disabled={isApproveDisabled}
          >
            Approve this Purchase Order
          </Dropdown.Item>
          <Dropdown.Divider />
          <Dropdown.Item
            onClick={onCreatePurchaseOrderLot}
            disabled={vendorActionsDisabled}
          >
            Create Purchase Order Lot{" "}
            {purchaseOrder?.vendor === null ? (
              <small>(Set Vendor)</small>
            ) : null}
          </Dropdown.Item>
          <Dropdown.Divider />
          <Dropdown.Item
            onClick={onCreatePurchaseInvoice}
            disabled={vendorActionsDisabled}>Create Purchase Invoice</Dropdown.Item>
          <Dropdown.Item
            onClick={onCreatePurchaseCreditMemo}
            disabled={vendorActionsDisabled}
          >
            Create Purchase Credit Memo
          </Dropdown.Item>
          <Dropdown.Item
            onClick={onCreateVendorPayment}
            disabled={vendorActionsDisabled}
          >
            Create Vendor Payment
          </Dropdown.Item>
          <Dropdown.Divider />
          <Dropdown.Item
            onClick={onCreateItemLedgerEntry}
            disabled={vendorActionsDisabled}
          >
            Create Inventory Transaction
          </Dropdown.Item>
        </DropdownButton>
      </ButtonGroup>
    </Card.Header>
  );
}
