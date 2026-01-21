// purchase-order-bootstrap-ui/src/components/VendorPaymentModal/index.tsx
"use client";

import React from "react";
import { Modal, Button, Form, Row, Col, Table, Spinner } from "react-bootstrap";
import SearchSelectModal from "../SearchSelectModal";
import { useVendorPaymentForm } from "./useVendorPaymentForm";
import { getHeaderError } from "@/components/PuchaseOrderCreateEditModal/validatePurchaseOrderForm";

export default function VendorPaymentModal(props) {
  const {
    show,
    onHide,
    onSaved,
    vendorId,
    vendorLabel,
    mode = "create",
    id = null,
  } = props;

  const {
    header,
    setHeader,
    lines,
    toggleLine,
    setApplyAmount,
    amountToApply,
    amountToCredit,
    remainingAmount,
    loading,
    searchModal,
    openSearchModal,
    closeSearchModal,
    fetchVendors,
    fetchAccounts,
    handleSave,
    resetForm,
    validationErrors,
  } = useVendorPaymentForm({ show, onHide, onSaved, vendorId, vendorLabel, mode, id });

  const handleClose = () => {
    resetForm();
    onHide?.();
  };

  return (
    <>
      <Modal show={show} onHide={handleClose} fullscreen centered scrollable>
        <Modal.Header closeButton>
          <Modal.Title>{mode === "edit" ? "Edit Vendor Payment" : "Create Vendor Payment"}</Modal.Title>
        </Modal.Header>

        <Modal.Body>


          {validationErrors.errors.global.length > 0 && (
            <div className="alert alert-danger">
              {validationErrors.errors.global.map((msg, idx) => (
                <div key={idx}>{msg}</div>
              ))}
            </div>
          )}

          <Form>

            <Row className="mb-3">

              <Col md={2}>
                <Form.Label>Vendor</Form.Label>
                <Button
                  variant={`outline-primary ${getHeaderError(validationErrors, "vendor") ? "border-danger" : ""}`}
                  className="w-100 text-start"
                  onClick={() => openSearchModal({
                    show: true,
                    title: "Select Vendor",
                    fetchPage: fetchVendors,
                    onSelect: (opt) => {
                      setHeader({
                        ...header,
                        vendor: opt.value,
                        vendor_label: opt.label,
                      });
                    },
                  })}
                  disabled={header.vendor_disabled}
                >
                  {header.vendor_label || "Select Vendor"}
                </Button>
                {getHeaderError(validationErrors, "vendor") && (
                  <div className="text-danger small">
                    {getHeaderError(validationErrors, "vendor")}
                  </div>
                )}
              </Col>

              <Col md={3}>
                <Form.Label>Account</Form.Label>
                <Button
                  variant={`outline-primary ${getHeaderError(validationErrors, "account") ? "border-danger" : ""}`}
                  className="w-100 text-start"
                  onClick={() =>
                    openSearchModal({
                      show: true,
                      title: "Select Account",
                      fetchPage: fetchAccounts,
                      onSelect: (opt) => {
                        setHeader({
                          ...header,
                          account: opt.value,
                          account_label: opt.label,
                        });
                      },
                    })
                  }
                >
                  {header.account_label || "Select Account"}
                </Button>
                {getHeaderError(validationErrors, "account") && (
                  <div className="text-danger small">
                    {getHeaderError(validationErrors, "account")}
                  </div>
                )}
              </Col>

              <Col md={2}>
                <Form.Label>Ref</Form.Label>
                <Form.Control
                  type="text"
                  value={header.document_number || ""}
                  onChange={(e) => setHeader({ ...header, document_number: e.target.value })}
                />
              </Col>

              <Col md={2}>
                <Form.Label>Payment Date</Form.Label>
                <Form.Control
                  type="date"
                  value={header.posting_date || ""}
                  onChange={(e) => setHeader({ ...header, posting_date: e.target.value })}
                  isInvalid={!!getHeaderError(validationErrors, "posting_date")}
                />
                {getHeaderError(validationErrors, "posting_date") && (
                  <div className="text-danger small">
                    {getHeaderError(validationErrors, "posting_date")}
                  </div>
                )}
              </Col>
              <Col md={1}></Col>
              <Col md={2}>
                <Form.Label>Amount</Form.Label>
                <Form.Control
                  type="number"
                  step="0.01"
                  value={header.amount || ""}
                  onChange={(e) => setHeader({ ...header, amount: e.target.value })}
                />
              </Col>

            </Row>

            {/* Outstanding Transactions */}
            <Row className="mb-3">
              <Col>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <h6 className="mb-0">Outstanding Transactions</h6>
                  {loading && <Spinner animation="border" size="sm" />}
                </div>
                <Table size="sm" bordered hover>
                  <colgroup>
                    <col style={{ width: "40px" }} />
                    <col />
                    <col style={{ width: "120px" }} />
                    <col style={{ width: "160px" }} />
                    <col style={{ width: "160px" }} />
                    <col style={{ width: "180px" }} />
                  </colgroup>
                  <thead className="table-light">
                    <tr>
                      <th style={{ width: 40 }} className="text-center">✓</th>
                      <th>Description</th>
                      <th className="text-center">Due Date</th>
                      <th className="text-end">Original Amount</th>
                      <th className="text-end">Open Balance</th>
                      <th className="text-end" style={{ width: 160 }}>Payment</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lines.filter((l) => l.type === "invoice").length === 0 && (
                      <tr><td colSpan={6} className="text-center text-muted">No outstanding invoices.</td></tr>
                    )}
                    {lines.filter((l) => l.type === "invoice").map((line) => (
                      <tr key={`inv-${line.id}`}>
                        <td className="text-center align-middle">
                          <Form.Check
                            type="checkbox"
                            checked={!!line.selected}
                            onChange={(e) => toggleLine(line.id, line.type, e.target.checked)}
                          />
                        </td>
                        <td className="align-middle">
                          <div className="fw-semibold">{line.description}</div>
                          <div className="text-muted small">
                            {line.type_label || line.type} • {line.reference_number}
                          </div>
                        </td>
                    <td className="align-middle text-center">{line.due_date || "—"}</td>
                        <td className="text-end align-middle">
                          ${Number(line.original_amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                        <td className="text-end align-middle">
                          ${Number(line.open_balance || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                        <td className="text-end align-middle">
                      <Form.Control
                        type="number"
                        step="0.01"
                        value={line.apply}
                        onChange={(e) => setApplyAmount(line.id, line.type, Number(e.target.value))}
                        className="text-end"
                      />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Col>
            </Row>

            {/* Credits */}
            <Row className="mb-3">
              <Col>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <h6 className="mb-0">Outstanding Credits</h6>
                </div>
                <Table size="sm" bordered hover>
                  <colgroup>
                    <col style={{ width: "40px" }} />
                    <col />
                    <col style={{ width: "120px" }} />
                    <col style={{ width: "160px" }} />
                    <col style={{ width: "160px" }} />
                    <col style={{ width: "180px" }} />
                  </colgroup>
                  <thead className="table-light">
                    <tr>
                      <th style={{ width: 40 }} className="text-center">✓</th>
                      <th>Description</th>
                      <th className="text-center"> Date</th>
                      <th className="text-end">Original Amount</th>
                      <th className="text-end">Open Balance</th>
                      <th className="text-end" style={{ width: 160 }}>Payment</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lines.filter((l) => l.type === "credit_memo" || l.type === "payment").length === 0 && (
                      <tr><td colSpan={6} className="text-center text-muted">No outstanding credits.</td></tr>
                    )}
                    {lines.filter((l) => l.type === "credit_memo" || l.type === "payment").map((line) => (
                      <tr key={`${line.type}-${line.id}`}>
                        <td className="text-center align-middle">
                          <Form.Check
                            type="checkbox"
                            checked={!!line.selected}
                            onChange={(e) => toggleLine(line.id, line.type, e.target.checked)}
                          />
                        </td>
                        <td className="align-middle">
                          <div className="fw-semibold">{line.description}</div>
                          <div className="text-muted small">
                            {line.type_label || line.type} • {line.reference_number}
                          </div>
                        </td>
                    <td className="align-middle text-center">{line.due_date || "—"}</td>
                        <td className="text-end align-middle">
                          ${Number(line.original_amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                        <td className="text-end align-middle">
                          ${Number(line.open_balance || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                        <td className="text-end align-middle">
                      <Form.Control
                        type="number"
                        step="0.01"
                        value={line.apply}
                        onChange={(e) => setApplyAmount(line.id, line.type, Number(e.target.value))}
                        className="text-end"
                      />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Col>
            </Row>

          </Form>

          <div className="mt-5 mb-2 d-flex flex-column align-items-end fs-5" style={{ maxWidth: 360, marginLeft: "auto" }}>
            <div className="d-flex justify-content-between w-100 mb-2">
              <div className="fw-semibold">Remaining Amount</div>
              <div className="fw-semibold text-end" style={{ minWidth: 160 }}>
                ${Number(remainingAmount ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>
            <div className="d-flex justify-content-between w-100 mb-2">
              <div className="fw-semibold">Amount to Apply</div>
              <div className="fw-semibold text-end" style={{ minWidth: 160 }}>
                ${Number(amountToApply || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>
            <div className="d-flex justify-content-between w-100">
              <div className="fw-semibold">Amount to Credit</div>
              <div className="fw-semibold text-end" style={{ minWidth: 160 }}>
                ${Number(amountToCredit || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
            </div>
          </div>

        </Modal.Body>

        <Modal.Footer>

          <Button variant="secondary" onClick={handleClose}>
            Cancel
          </Button>

          <Button variant="primary" onClick={handleSave}>
            {mode === "edit" ? "Update Payment" : "Save Payment"}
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
  );
}
