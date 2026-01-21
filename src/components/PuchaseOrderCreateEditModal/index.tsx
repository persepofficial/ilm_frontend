// purchase-order-bootstrap-ui/src/components/PuchaseOrderCreateEditModal/index.tsx

"use client";

import React from "react";
import { Modal, Button } from "react-bootstrap";
import { usePurchaseOrderForm } from "./usePurchaseOrderForm";
import { PurchaseOrderHeaderForm } from "./PurchaseOrderHeaderForm";
import { PurchaseOrderLineItemsTable } from "./PurchaseOrderLineItemsTable";
import { getGlobalError } from "@/components/PuchaseOrderCreateEditModal/validatePurchaseOrderForm"
import SearchSelectModal from "../SearchSelectModal";

export default function PurchaseOrderCreateEditModal(props) {
  const {
    show,
    onHide,
    mode,
    header,
    setHeader,
    lineItems,
    handleSetLineItems,
    validationErrors,
    totalAmount,
    handleSave,
    openSearchModal,
    searchModal,
    closeSearchModal,
    fetchCompanyCodeListPageFn,
    fetchVendorListPageFn,
    fetchUserListPageFn,
    fetchPaymentTermListPageFn,
    fetchItemListPageFn,
    fetchItemAssemblyBomListPageFn,
    fetchAccountListPageFn,
    fetchLocationListPageFn
  } = usePurchaseOrderForm(props);

  const handleClose = () => {
    onHide?.();
  };

  return (
    <>
      <Modal show={show} onHide={handleClose} fullscreen centered scrollable>
        <Modal.Header closeButton>
          <Modal.Title>{mode === "edit" ? "Edit Purchase Order" : "Create Purchase Order"}</Modal.Title>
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

          <PurchaseOrderHeaderForm
            header={header}
            setHeader={setHeader}
            validationErrors={validationErrors}
            openSearchModal={openSearchModal}
            fetchCompanyCodes={fetchCompanyCodeListPageFn}
            fetchVendors={fetchVendorListPageFn}
            fetchUsers={fetchUserListPageFn}
            fetchPaymentTerms={fetchPaymentTermListPageFn}
          />
          
          <PurchaseOrderLineItemsTable
            lineItems={lineItems}
            handleSetLineItems={handleSetLineItems}
            openSearchModal={openSearchModal}
            validationErrors={validationErrors}
            fetchItems={fetchItemListPageFn}
            fetchAssemblyBomItems={fetchItemAssemblyBomListPageFn}
            fetchAccounts={fetchAccountListPageFn}
            fetchLocations={fetchLocationListPageFn}
          />

          <div className="d-flex justify-content-end mt-5">
            <h5>Total Amount: ${(Number(totalAmount || 0)).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h5>
          </div>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>Cancel</Button>
          <Button variant="primary" onClick={handleSave}>{mode === "edit" ? "Update Purchase Order" : "Save Purchase Order"}</Button>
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
        />
      )}
    </>
  );
}
