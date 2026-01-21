// purchase-order-bootstrap-ui/src/components/PurchaseInvoiceCreateEditModal/index.tsx
// purchase-order-bootstrap-ui/src/components/PurchaseOrderLotCreateEditModal/index.tsx

"use client";

import React from "react";
import { Modal, Button, Form, Row, Col } from "react-bootstrap";
import { usePurchaseInvoiceForm } from "./usePurchaseInvoiceForm";
import { PurchaseInvoiceHeaderForm } from "./PurchaseInvoiceHeaderForm";
import { PurchaseInvoiceItemsTable } from "./PurchaseInvoiceItemsTable";
import { getGlobalError } from "@/components/PuchaseOrderCreateEditModal/validatePurchaseOrderForm"
import SearchSelectModal from "../SearchSelectModal";

export default function PuchaseInvoiceCreateEditModal(props) {
  const {
    show,
    onHide,
    mode,
    companyCodeId, 
    companyCodeLabel,
    vendorId,
    id,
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
    fetchAvailableVendorLotLinePageFn,
    fetchVendorListPageFn,
    fetchUserListPageFn,
    fetchPaymentTermListPageFn,
    fetchItemListPageFn,
    fetchItemAssemblyBomListPageFn,
    fetchAccountListPageFn,
    fetchLocationListPageFn,
    fetchAvailablePurchaseOrderLinePageFn
  } = usePurchaseInvoiceForm(props);

  const handleClose = () => {
    onHide?.();
  };

  return (
    <>
      <Modal show={show} onHide={handleClose} fullscreen centered scrollable>

        <Modal.Header closeButton>
          <Modal.Title> {mode === "edit" ? "Edit Purchase Invoice" : "Create Purchase Invoice"} </Modal.Title>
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



          <PurchaseInvoiceHeaderForm
            header={header}
            setHeader={setHeader}
            validationErrors={validationErrors}
            openSearchModal={openSearchModal}
            fetchCompanyCodes={fetchCompanyCodeListPageFn}
            fetchVendors={fetchVendorListPageFn}
            // fetchUsers={fetchUserListPageFn}
            fetchPaymentTerms={fetchPaymentTermListPageFn}
          />

          <PurchaseInvoiceItemsTable
            purchaseInvoiceId={null}
            vendorId={vendorId}
            header={header}
            lineItems={lineItems}
            handleSetLineItems={handleSetLineItems}
            openSearchModal={openSearchModal}
            validationErrors={validationErrors}
            fetchAvailableVendorLotLinePageFn={fetchAvailableVendorLotLinePageFn}
          fetchAvailablePurchaseOrderLinePageFn={fetchAvailablePurchaseOrderLinePageFn}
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

          <Button variant="secondary" onClick={handleClose}>
            Cancel
          </Button>

          <Button variant="primary" onClick={handleSave}>
            {mode === "edit" ? "Update Purchase invoice" : "Save Purchase Invoice"}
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
