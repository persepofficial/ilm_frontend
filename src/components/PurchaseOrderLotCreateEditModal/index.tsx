// purchase-order-bootstrap-ui/src/components/PurchaseOrderLotCreateEditModal/index.tsx

"use client";

import React from "react";
import { Modal, Button, Form, Row, Col } from "react-bootstrap";
import { usePurchaseOrderLotForm } from "./usePurchaseOrderLotForm";
import { PurchaseOrderLotHeaderForm } from "./PurchaseOrderLotHeaderForm";
import { PurchaseOrderLotLineItemsTable } from "./PurchaseOrderLotLineItemsTable";
import { getGlobalError } from "@/components/PuchaseOrderCreateEditModal/validatePurchaseOrderForm"
import SearchSelectModal from "../SearchSelectModal";

export default function PuchaseOrderLotCreateEditModal(props) {
  const {
    closeSearchModal,
    fetchOpenPurchaseOrdersPageFn,
    fetchVendorListPageFn,
    fetchUserListPageFn,
    fetchPaymentTermListPageFn,
    fetchItemListPageFn,
    fetchItemAssemblyBomListPageFn,
    fetchAccountListPageFn,
    fetchLocationCodeListPageFn,
    fetchAvailablePurchaseOrderLinePageFn,
    handleSave,
    handleSetLineItems,
    header,
    id,
    lineItems,
    mode,
    onHide,
    openSearchModal,
    purchaseOrderId,
    searchModal,
    setAssemblyItemOnSelect,
    setDeleteOnclick,
    setGLAccountOnSelect,
    setHeader,
    setItemOnSelect,
    setPurchaseOrderLineOnSelect,
    setTypeOnChange,
    show,
    totalAmount,
    validationErrors,
  } = usePurchaseOrderLotForm(props);


  return (
    <>
      <Modal show={show} onHide={onHide} fullscreen centered scrollable>

        <Modal.Header closeButton>
          <Modal.Title> {mode === "edit" ? "Edit Purchase Order Lot" : "Create Purchase Order Lot"} </Modal.Title>
        </Modal.Header>

        <Modal.Body>



          {getGlobalError(validationErrors, "all") && (
            <div className="alert alert-danger mt-2 mb-3">
              <p className="mb-2">Please correct the highlighted fields before saving.</p>
              <ul className="py-0 my-0">
                {(getGlobalError(validationErrors, "all") as string[]).map((msg, i) => (
                  <li key={i}>{msg}</li>
                ))}
              </ul>
            </div>
          )}

          <PurchaseOrderLotHeaderForm
            header={header}
            setHeader={setHeader}
            validationErrors={validationErrors}
            openSearchModal={openSearchModal}
            fetchOpenPurchaseOrders={fetchOpenPurchaseOrdersPageFn}
            fetchVendors={fetchVendorListPageFn}
            fetchUsers={fetchUserListPageFn}
            fetchPaymentTerms={fetchPaymentTermListPageFn}
          />

          <PurchaseOrderLotLineItemsTable
            purchaseOrderId={purchaseOrderId}
            purchaseOrderLotId={id}
            lineItems={lineItems}
            handleSetLineItems={handleSetLineItems}
            openSearchModal={openSearchModal}
            setDeleteOnclick={setDeleteOnclick}
            setTypeOnChange={setTypeOnChange}
            setGLAccountOnSelect={setGLAccountOnSelect}
            setPurchaseOrderLineOnSelect={setPurchaseOrderLineOnSelect}
            setItemOnSelect={setItemOnSelect}
            setAssemblyItemOnSelect={setAssemblyItemOnSelect}
            fetchAvailablePurchaseOrderLineItems={fetchAvailablePurchaseOrderLinePageFn}
            fetchItems={fetchItemListPageFn}
            fetchAssemblyBomItems={fetchItemAssemblyBomListPageFn}
            fetchAccounts={fetchAccountListPageFn}
            fetchLocations={fetchLocationCodeListPageFn}
            validationErrors={validationErrors}
          />


          <div className="d-flex justify-content-end mt-5">
            <h5>Total Amount: ${(Number(totalAmount || 0)).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h5>
          </div>
        </Modal.Body>

        <Modal.Footer>

          <Button variant="secondary" onClick={onHide}>
            Cancel
          </Button>

          <Button variant="primary" onClick={handleSave}>
            {mode === "edit" ? "Update Purchase Order Lot" : "Save Purchase Order Lot"}
          </Button>

        </Modal.Footer>

      </Modal>

      {/* 🔍 Search Select Modal */}
      {searchModal.show && (
        <SearchSelectModal
          show={searchModal.show}
          title={searchModal.title}
          fetchPage={searchModal.fetchPage}
          onSelect={searchModal.onSelect}
          onHide={closeSearchModal}
          extraParams={searchModal.extraParams}
        />
      )}
    </>
  )
}
