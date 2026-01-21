// purchase-order-bootstrap-ui/src/components/ItemLedgerCreateEditModal/index.tsx
"use client";

import React from "react";
import { Modal, Button } from "react-bootstrap";
import { useItemLedgerCreateEditModal, ItemLedgerCreateEditModalProps } from "./useItemLedgerCreateEditModal";
import { ItemLedgerHeaderForm } from "./ItemLedgerHeaderForm";
import { ItemLedgerTableForm } from "./ItemLedgerTableForm";
import { getGlobalError } from "@/components/PuchaseOrderCreateEditModal/validatePurchaseOrderForm";
import SearchSelectModal from "../SearchSelectModal";

export default function ItemLedgerCreateEditModal(props: ItemLedgerCreateEditModalProps) {
  const {
    show,
    onHide,
    mode,
    id,
    header,
    setHeader,
    lineItems,
    handleSetLineItems,
    removeLine,
    validationErrors,
    totalAmount,
    handleSave,
    isSubmitting,
    openSearchModal,
    searchModal,
    closeSearchModal,
    fetchCompanyCodeListPageFn,
    fetchVendorListPageFn,
    fetchItemListPageFn,
    fetchItemAssemblyBomListPageFn,
    fetchLocationCodeListPageFn,
    fetchAvailableItemLedgerLotLinePageFn,
    disableEntryControls,
  } = useItemLedgerCreateEditModal(props);

  const handleClose = () => {
    onHide?.();
  };

  return (
    <>
      <Modal show={show} onHide={handleClose} fullscreen centered scrollable>
        <Modal.Header closeButton>
          <Modal.Title>
            {mode === "edit" ? "Edit Inventory Transaction" : "Create Inventory Transaction"}
          </Modal.Title>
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

          <div className="mb-4">
            <ItemLedgerHeaderForm
              header={header}
              setHeader={setHeader}
              validationErrors={validationErrors}
              openSearchModal={openSearchModal}
              fetchCompanyCodes={fetchCompanyCodeListPageFn}
              fetchVendors={fetchVendorListPageFn}
            />
          </div>

          <div className="mt-4">
          <ItemLedgerTableForm
            lineItems={lineItems}
            handleSetLineItems={handleSetLineItems}
            removeLine={removeLine}
            validationErrors={validationErrors}
            openSearchModal={openSearchModal}
            fetchItems={fetchItemListPageFn}
            fetchAssemblyBomItems={fetchItemAssemblyBomListPageFn}
            fetchLocationCodes={fetchLocationCodeListPageFn}
            fetchAvailableLotLines={fetchAvailableItemLedgerLotLinePageFn}
            vendorId={header.vendor}
            disableEntryControls={disableEntryControls}
            inventoryEntryId={id}
            entryType={header.entry_type}
          />
          </div>

          <div className="d-flex justify-content-end mt-4">
            <h5>
              Total Cost: ${totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h5>
          </div>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSave} disabled={isSubmitting}>
            {mode === "edit" ? "Update Inventory Transaction" : "Record Inventory Transaction"}
          </Button>
        </Modal.Footer>
      </Modal>

      {searchModal.show &&
        searchModal.fetchPage &&
        searchModal.onSelect && (
          <SearchSelectModal
            show={searchModal.show}
            title={searchModal.title}
            fetchPage={searchModal.fetchPage}
            onSelect={(opt) => {
              searchModal.onSelect?.(opt);
              closeSearchModal();
            }}
            onHide={closeSearchModal}
            extraParams={searchModal.extraParams}
          />
        )}
    </>
  );
}
