// purchase-order-bootstrap-ui/src/components/PurchaseCreditMemoCreateEditModal/PurchaseCreditMemoHeaderForm.tsx
import React from "react";
import { Form, Row, Col, Button, InputGroup } from "react-bootstrap";
import { PurchaseInvoiceHeaderFormProps } from "@/types/PurchaseInvoiceHeaderFormProps";
import { getHeaderError } from '@/components/PuchaseOrderCreateEditModal/validatePurchaseOrderForm'

export function PurchaseCreditMemoHeaderForm({ header, setHeader, validationErrors, openSearchModal, fetchCompanyCodes, fetchVendors, fetchPaymentTerms, }: PurchaseInvoiceHeaderFormProps) {

    return (


        <Form>

            <Row className="mb-5">
                <Col md={2}>
                    <Form.Label>Company Code</Form.Label>
                    <Button
                        variant={`outline-primary ${getHeaderError(validationErrors, "company_code") ? "border-danger" : ""}`}
                        className="w-100 text-start"
                        onClick={() => openSearchModal({
                            show: true,
                            title: "Select Company Code",
                            fetchPage: fetchCompanyCodes,
                            onSelect: (opt) => {
                                setHeader({
                                    ...header,
                                    company_code: opt.value,
                                    company_code_label: opt.label,
                                });
                            },
                        })}
                        disabled={header.company_code_disabled}
                    >
                        {header.company_code_label || "Select Company Code"}
                    </Button>

                    {getHeaderError(validationErrors, "company_code") && (
                        <div className="text-danger small">
                            {getHeaderError(validationErrors, "company_code")}
                        </div>
                    )}
                </Col>

                <Col md={2}>
                    <Form.Label>Vendor</Form.Label>
                    <Button
                        variant="outline-primary"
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
                </Col>

                <Col md={2}>
                    <Form.Label>Payment Terms</Form.Label>
                    <Button
                        variant="outline-primary"
                        className="w-100 text-start"
                        onClick={() => openSearchModal({
                            show: true,
                            title: "Select Payment Terms",
                            fetchPage: fetchPaymentTerms,
                            onSelect: (opt) => {
                                setHeader({
                                    ...header,
                                    payment_term: opt.value,
                                    payment_term_label: opt.label,
                                });
                            },
                        })}
                        disabled={header.payment_term_disabled}
                    >
                        {header.payment_term_label || "Select Payment Terms"}
                    </Button>
                </Col>
                
                <Col md={2}>
                    <Form.Label>Credit Memo Number</Form.Label>
                    <Form.Control
                        type="text"
                        value={header.number || ""}
                        onChange={(e) => setHeader({ ...header, number: e.target.value })}
                        isInvalid={!!getHeaderError(validationErrors, "number")}
                    />

                    {getHeaderError(validationErrors, "number") && (
                        <div className="text-danger small">
                            {getHeaderError(validationErrors, "number")}
                        </div>
                    )}
                </Col>


                <Col md={2}>
                    <Form.Label>Credit Memo Date</Form.Label>
                    <Form.Control
                        type="date"
                        value={header.date || ""}
                        onChange={(e) => setHeader({ ...header, date: e.target.value })}
                        isInvalid={!!getHeaderError(validationErrors, "date")}
                    />

                    {getHeaderError(validationErrors, "date") && (
                        <div className="text-danger small">
                            {getHeaderError(validationErrors, "date")}
                        </div>
                    )}
                </Col>

                <Col md={2}>
                    <Form.Label>Due Date</Form.Label>
                    <Form.Control
                        type="date"
                        value={header.due_date || ""}
                        onChange={(e) => setHeader({ ...header, due_date: e.target.value })}
                        isInvalid={!!getHeaderError(validationErrors, "due_date")}
                    />

                    {getHeaderError(validationErrors, "due_date") && (
                        <div className="text-danger small">
                            {getHeaderError(validationErrors, "due_date")}
                        </div>
                    )}
                </Col>


            </Row>


        </Form>
    );
}
