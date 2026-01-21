// purchase-order-bootstrap-ui/src/features/purcse_order/PurchaseOrderDetailPage/index.tsx
"use client";

import React from "react";
import { Card } from "react-bootstrap";
import PurchaseOrderCreateEditModal from "@/components/PuchaseOrderCreateEditModal";
import PurchaseOrderLotCreateEditModal from "@/components/PurchaseOrderLotCreateEditModal";
import PurchaseInvoiceCreateEditModal from "@/components/PurchaseInvoiceCreateEditModal";
import PurchaseCreditMemoCreateEditModal from "@/components/PurchaseCreditMemoCreateEditModal";
import VendorPaymentModal from "@/components/VendorPaymentModal";
import ItemLedgerCreateEditModal from "@/components/ItemLedgerCreateEditModal";
import { HeaderSection } from "./HeaderSection";
import { BodySection } from "./BodySection";
import { TabsSection } from "./TabsSection";
import { usePurchaseOrderDetailPage } from "./usePurchaseOrderDetailPage";

export default function PurchaseOrderDetail(props: any) {
  const {
    purchaseOrder,
    activeTab,
    showPurchaseOrderCreateEditModal,
    purchaseOrderLotCreateEditModalMode,
    purchaseOrderLotCreateEditModalId,
    showPurchaseOrderLotCreateEditModal,
    purchaseInvoiceCreateEditModalMode,
    purchaseInvoiceCreateEditModalId,
    showPurchaseInvoiceCreateEditModal,
    purchaseCreditMemoCreateEditModalMode,
    purchaseCreditMemoCreateEditModalId,
    showPurchaseCreditMemoCreateEditModal,
    vendorPaymentModalMode,
    vendorPaymentModalId,
    showVendorPaymentModal,
    itemLedgerModalMode,
    itemLedgerModalId,
    showItemLedgerModal,
    lotColumns,
    transactionColumns,
    itemLedgerColumns,
    itemLedgerEntries,
    itemLedgerLoading,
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
  } = usePurchaseOrderDetailPage(props);

  return (
    <div className="p-4">
      <Card className="shadow-sm mb-5">
        <HeaderSection
          purchaseOrder={purchaseOrder}
          vendorActionsDisabled={vendorActionsDisabled}
          onBack={handleBack}
          onEditPurchaseOrder={handleOpenPurchaseOrderEdit}
          onCreatePurchaseOrderLot={handleOpenPurchaseOrderLotCreate}
          onCreatePurchaseInvoice={handleOpenPurchaseInvoiceCreate}
          onCreatePurchaseCreditMemo={handleOpenPurchaseCreditMemoCreate}
          onCreateVendorPayment={handleOpenVendorPaymentCreate}
          onCreateItemLedgerEntry={handleOpenItemLedgerCreate}
          onApprovePurchaseOrder={handleApprovePurchaseOrder}
          isApproveDisabled={isApproveDisabled}
          onDeletePurchaseOrder={handleDeletePurchaseOrder}
        />

        <BodySection purchaseOrder={purchaseOrder} />
      </Card>

      <TabsSection
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        purchaseOrder={purchaseOrder}
        lotColumns={lotColumns}
        transactionColumns={transactionColumns}
        itemLedgerColumns={itemLedgerColumns}
        itemLedgerEntries={itemLedgerEntries}
        itemLedgerLoading={itemLedgerLoading}
        onCreatePurchaseOrderLot={handleOpenPurchaseOrderLotCreate}
        onAddTransaction={handleOpenPurchaseInvoiceCreate}
        onRecordActivity={handleOpenItemLedgerCreate}
        vendorActionsDisabled={vendorActionsDisabled}
      />

      <PurchaseOrderCreateEditModal
        show={showPurchaseOrderCreateEditModal}
        onHide={handleHidePurchaseOrderCreateEditModal}
        mode="edit"
        onSaved={handlePurchaseOrderSaved}
        id={purchaseOrder?.id}
      />

      <PurchaseOrderLotCreateEditModal
        show={showPurchaseOrderLotCreateEditModal}
        onHide={handleHidePurchaseOrderLotCreateEditModal}
        mode={purchaseOrderLotCreateEditModalMode}
        onSaved={handlePurchaseOrderLotSaved}
        purchaseOrderId={purchaseOrder?.id}
        purchaseOrderLabel={purchaseOrder?.number}
        purchaseOrderLotTotal={purchaseOrder?.lots.length}
        id={purchaseOrderLotCreateEditModalId}
      />

      <PurchaseInvoiceCreateEditModal
        show={showPurchaseInvoiceCreateEditModal}
        onHide={handleHidePurchaseInvoiceCreateEditModal}
        mode={purchaseInvoiceCreateEditModalMode}
        onSaved={handleTransactionSaved}
        companyCodeId={purchaseOrder?.company_code?.id}
        companyCodeLabel={`${purchaseOrder?.company_code?.code} - ${purchaseOrder?.company_code?.name}`}
        vendorId={purchaseOrder?.vendor?.id}
        vendorIdLabel={`${purchaseOrder?.vendor?.number} - ${purchaseOrder?.vendor?.display_name}`}
        paymentTermsId={purchaseOrder?.payment_terms?.id}
        paymentTermsLabel={`${purchaseOrder?.payment_terms?.code}`}
        id={purchaseInvoiceCreateEditModalId}
      />
      <PurchaseCreditMemoCreateEditModal
        show={showPurchaseCreditMemoCreateEditModal}
        onHide={handleHidePurchaseCreditMemoCreateEditModal}
        mode={purchaseCreditMemoCreateEditModalMode}
        onSaved={handleTransactionSaved}
        companyCodeId={purchaseOrder?.company_code?.id}
        companyCodeLabel={`${purchaseOrder?.company_code?.code} - ${purchaseOrder?.company_code?.name}`}
        vendorId={purchaseOrder?.vendor?.id}
        vendorIdLabel={`${purchaseOrder?.vendor?.number} - ${purchaseOrder?.vendor?.display_name}`}
        paymentTermsId={purchaseOrder?.payment_terms?.id}
        paymentTermsLabel={`${purchaseOrder?.payment_terms?.code}`}
        id={purchaseCreditMemoCreateEditModalId}
      />
      <VendorPaymentModal
        show={showVendorPaymentModal}
        onHide={handleHideVendorPaymentModal}
        onSaved={handleTransactionSaved}
        vendorId={purchaseOrder?.vendor?.id}
        vendorLabel={`${purchaseOrder?.vendor?.number} - ${purchaseOrder?.vendor?.display_name}`}
        mode={vendorPaymentModalMode}
        id={vendorPaymentModalId}
      />
      <ItemLedgerCreateEditModal
        show={showItemLedgerModal}
        onHide={handleHideItemLedgerModal}
        mode={itemLedgerModalMode}
        id={itemLedgerModalId}
        onSaved={handleItemLedgerSaved}
        companyCodeId={purchaseOrder?.company_code?.id ?? null}
        companyCodeLabel={
          purchaseOrder?.company_code
            ? `${purchaseOrder.company_code.code} - ${purchaseOrder.company_code.name}`
            : ""
        }
        vendorId={purchaseOrder?.vendor?.id ?? null}
        vendorLabel={
          purchaseOrder?.vendor
            ? `${purchaseOrder.vendor.number} - ${purchaseOrder.vendor.display_name}`
            : ""
        }
      />
    </div>
  );
}
