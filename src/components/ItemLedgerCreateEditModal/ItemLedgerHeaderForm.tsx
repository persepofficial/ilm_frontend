// purchase-order-bootstrap-ui/src/components/ItemLedgerCreateEditModal/ItemLedgerHeaderForm.tsx
import React from "react";
import { Form, Row, Col, Button } from "react-bootstrap";
import { getHeaderError } from "@/components/PuchaseOrderCreateEditModal/validatePurchaseOrderForm";
import type { SearchSelectModalFetchPageFn } from "@/types/SearchSelectModalFetchPageFn";
import { ItemLedgerOpenSearchModalConfig } from "./useItemLedgerCreateEditModal";
import {
  entryTypeOptions,
  EntryType,
  ItemLedgerFormValues,
  ItemLedgerValidationErrors,
} from "./validateItemLedgerCreateEditModal";

const ENTRY_TYPE_LABELS: Record<EntryType, string> = {
  purchase_receipt: "Purchase Receipt",
  notice_of_receipt: "Notice of Receipt",
  transfer: "Transfer",
};

type ItemLedgerHeaderFormProps = {
  header: ItemLedgerFormValues;
  setHeader: (header: ItemLedgerFormValues) => void;
  validationErrors: ItemLedgerValidationErrors;
  openSearchModal: (config: ItemLedgerOpenSearchModalConfig) => void;
  fetchCompanyCodes: SearchSelectModalFetchPageFn;
  fetchVendors: SearchSelectModalFetchPageFn;
};

export function ItemLedgerHeaderForm({
  header,
  setHeader,
  validationErrors,
  openSearchModal,
  fetchCompanyCodes,
  fetchVendors,
}: ItemLedgerHeaderFormProps) {
  return (
    <Form>
      <Row className="mb-4">
        <Col md={3}>
          <Form.Label>Entry Type</Form.Label>
          <Form.Select
            value={header.entry_type || ""}
            onChange={(e) =>
              setHeader({
                ...header,
                entry_type: e.target.value as EntryType,
              })
            }
            isInvalid={!!getHeaderError(validationErrors, "entry_type")}
          >
            <option value="">Select Entry Type</option>
            {entryTypeOptions.map((type) => (
              <option key={type} value={type}>
                {ENTRY_TYPE_LABELS[type]}
              </option>
            ))}
          </Form.Select>
          {getHeaderError(validationErrors, "entry_type") && (
            <div className="text-danger small mt-1">
              {getHeaderError(validationErrors, "entry_type")}
            </div>
          )}
        </Col>
        <Col md={3}>
          <Form.Label>Vendor</Form.Label>
            <Button
              variant={`outline-primary ${getHeaderError(validationErrors, "vendor") ? "border-danger" : ""}`}
              className="w-100 text-start"
              onClick={() =>
                openSearchModal({
                  title: "Select Vendor",
                  fetchPage: fetchVendors,
                  requireEntryType: false,
                  onSelect: (opt) => {
                    setHeader({
                      ...header,
                      vendor: opt.value,
                      vendor_label: opt.label,
                    });
                  },
                })
              }
              disabled={header.vendor_disabled}
            >
              {header.vendor_label || "Select Vendor"}
            </Button>
        </Col>

        <Col md={3}>
          <Form.Label>Company Code</Form.Label>
          <Button
            variant={`outline-primary ${getHeaderError(validationErrors, "company_code") ? "border-danger" : ""}`}
            className="w-100 text-start"
            onClick={() =>
              openSearchModal({
                title: "Select Company Code",
                fetchPage: fetchCompanyCodes,
                onSelect: (opt) => {
                  setHeader({
                    ...header,
                    company_code: opt.value,
                    company_code_label: opt.label,
                  });
                },
              })
            }
            disabled={header.company_code_disabled}
          >
            {header.company_code_label || "Select Company Code"}
          </Button>
          {getHeaderError(validationErrors, "company_code") && (
            <div className="text-danger small mt-1">
              {getHeaderError(validationErrors, "company_code")}
            </div>
          )}
        </Col>

        <Col md={3}>
          <Form.Label>Posting Date</Form.Label>
          <Form.Control
            type="date"
            value={header.posting_date || ""}
            onChange={(e) =>
              setHeader({
                ...header,
                posting_date: e.target.value,
              })
            }
            isInvalid={!!getHeaderError(validationErrors, "posting_date")}
          />
          {getHeaderError(validationErrors, "posting_date") && (
            <div className="text-danger small mt-1">
              {getHeaderError(validationErrors, "posting_date")}
            </div>
          )}
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={{ span: 4, offset: 8 }} className="text-end">
          <Form.Label>Notes</Form.Label>
          <Form.Control
            as="textarea"
            rows={3}
            value={header.notes || ""}
            onChange={(e) => setHeader({ ...header, notes: e.target.value })}
          />
        </Col>
      </Row>
    </Form>
  );
}
