// purchase-order-bootstrap-ui/src/components/PuchaseOrderCreateEditModal/PurchaseOrderHeaderForm.tsx
import React from "react";
import { Form, Row, Col, Button, InputGroup } from "react-bootstrap";
import { PurchaseOrderHeaderFormProps } from "@/types";
import { getHeaderError } from '@/components/PuchaseOrderCreateEditModal/validatePurchaseOrderForm'

export function PurchaseOrderHeaderForm({ header, setHeader, validationErrors, openSearchModal, fetchCompanyCodes, fetchVendors, fetchUsers, fetchPaymentTerms, }: PurchaseOrderHeaderFormProps) {

    return (
        <Form>
            <Row className="mb-3">
                <Col md={3}>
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
                    >
                        {header.company_code_label || "Select Company Code"}
                    </Button>

                    {getHeaderError(validationErrors, "company_code") && (
                        <div className="text-danger small">
                            {getHeaderError(validationErrors, "company_code")}
                        </div>
                    )}
                </Col>
                <Col md={3}>
                    <Form.Label>Assigned To</Form.Label>
                    <Button
                        variant={`outline-primary ${getHeaderError(validationErrors, "assigned_user") ? "border-danger" : ""}`}
                        className="w-100 text-start"

                        onClick={() => openSearchModal({
                            show: true,
                            title: "Select User",
                            fetchPage: fetchUsers,
                            onSelect: (opt) => {
                                setHeader({
                                    ...header,
                                    assigned_user: opt.value,
                                    assigned_user_label: opt.label,
                                });
                            },
                        })}

                    >
                        {header.assigned_user_label || "Select User"}
                    </Button>

                    {getHeaderError(validationErrors, "assigned_user") && (
                        <div className="text-danger small">
                            {getHeaderError(validationErrors, "assigned_user")}
                        </div>
                    )}
                </Col>

                <Col md={3}>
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
                    >
                        {header.vendor_label || "Select Vendor"}
                    </Button>
                </Col>

                <Col md={3}>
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
                    >
                        {header.payment_term_label || "Select Payment Terms"}
                    </Button>
                </Col>
            </Row>
            <Row className="mb-5">

                <Col md={1}>
                    <Form.Label>Number</Form.Label>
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
                <Col md={1}>
                    <Form.Label>Status</Form.Label>
                    <Form.Select
                        value={header.status}
                        onChange={(e) => setHeader({ ...header, status: e.target.value })}
                    >
                        <option value="draft">Draft</option>
                        <option value="proposed">Proposed</option>
                        <option value="pending">Pending Approval</option>
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
                        <option value="open">Open</option>
                        <option value="closed">Closed</option>
                    </Form.Select>
                </Col>
                <Col md={3}>
                    <Form.Label>Approved Remark</Form.Label>
                    <Form.Control
                        as="textarea"
                        rows={1}
                        placeholder="Enter approval notes..."
                        value={header.approved_remark || ""}
                        onChange={(e) => setHeader({ ...header, approved_remark: e.target.value })}
                    />
                </Col>

                <Col md={1}>
                    <Form.Label>Order Date</Form.Label>
                    <Form.Control
                        type="date"
                        value={header.order_date || ""}
                        onChange={(e) => setHeader({ ...header, order_date: e.target.value })}
                        isInvalid={!!getHeaderError(validationErrors, "order_date")}
                    />

                    {getHeaderError(validationErrors, "order_date") && (
                        <div className="text-danger small">
                            {getHeaderError(validationErrors, "order_date")}
                        </div>
                    )}
                </Col>
                <Col md={1}>
                    <Form.Label>Est. Inspection Date</Form.Label>
                    <Form.Control
                        type="date"
                        value={header.estimated_inspection_date || ""}
                        onChange={(e) => setHeader({ ...header, estimated_inspection_date: e.target.value })}
                        isInvalid={!!getHeaderError(validationErrors, "estimated_inspection_date")}
                    />

                    {getHeaderError(validationErrors, "estimated_inspection_date") && (
                        <div className="text-danger small">
                            {getHeaderError(validationErrors, "estimated_inspection_date")}
                        </div>
                    )}
                </Col>
                <Col md={1}>
                    <Form.Label>Exp. Departure</Form.Label>
                    <Form.Control
                        type="date"
                        value={header.expected_time_of_departure || ""}
                        onChange={(e) => setHeader({ ...header, expected_time_of_departure: e.target.value })}
                        // isInvalid={!!validationErrors.expected_time_of_departure}
                        isInvalid={!!getHeaderError(validationErrors, "expected_time_of_departure")}
                    />

                    {getHeaderError(validationErrors, "expected_time_of_departure") && (
                        <div className="text-danger small">
                            {getHeaderError(validationErrors, "expected_time_of_departure")}
                        </div>
                    )}
                </Col>
                <Col md={1}>
                    <Form.Label>Exp. Payment Date</Form.Label>
                    <Form.Control
                        type="date"
                        value={header.expected_payment_date || ""}
                        onChange={(e) => setHeader({ ...header, expected_payment_date: e.target.value })}
                        isInvalid={!!getHeaderError(validationErrors, "expected_payment_date")}
                    />
                    {getHeaderError(validationErrors, "expected_payment_date") && (
                        <div className="text-danger small">
                            {getHeaderError(validationErrors, "expected_payment_date")}
                        </div>
                    )}
                </Col>
                <Col md={1}>
                    <Form.Label>Exp. Arrival</Form.Label>
                    <Form.Control
                        type="date"
                        value={header.expected_time_of_arrival || ""}
                        onChange={(e) => setHeader({ ...header, expected_time_of_arrival: e.target.value })}
                        isInvalid={!!getHeaderError(validationErrors, "expected_time_of_arrival")}
                    />
                    {getHeaderError(validationErrors, "expected_time_of_arrival") && (
                        <div className="text-danger small">
                            {getHeaderError(validationErrors, "expected_time_of_arrival")}
                        </div>
                    )}
                </Col>
                <Col md={1}>
                    <Form.Group controlId="estimated_freight_total">
                        <Form.Label>Est. Freight Total</Form.Label>

                        <InputGroup hasValidation>
                            <InputGroup.Text>$</InputGroup.Text>
                            <Form.Control
                                type="number"
                                value={header.estimated_freight_total || "0.00"}
                                className="text-end"
                                onChange={(e) =>
                                    setHeader({
                                        ...header,
                                        estimated_freight_total: e.target.value,
                                    })
                                }
                                isInvalid={!!getHeaderError(validationErrors, "estimated_freight_total")}
                            />
                            <Form.Control.Feedback type="invalid">
                                {getHeaderError(validationErrors, "estimated_freight_total")}
                            </Form.Control.Feedback>
                        </InputGroup>
                    </Form.Group>
                </Col>
                <Col md={1}>
                    <Form.Group controlId="estimated_tariff_total">
                        <Form.Label>Est. Tariff Total</Form.Label>

                        <InputGroup hasValidation>
                            <InputGroup.Text>$</InputGroup.Text>
                            <Form.Control
                                type="number"
                                value={header.estimated_tariff_total || "0.00"}
                                className="text-end"
                                onChange={(e) =>
                                    setHeader({
                                        ...header,
                                        estimated_tariff_total: e.target.value,
                                    })
                                }
                                isInvalid={!!getHeaderError(validationErrors, "estimated_tariff_total")}
                            />
                            <Form.Control.Feedback type="invalid">
                                {getHeaderError(validationErrors, "estimated_tariff_total")}
                            </Form.Control.Feedback>
                        </InputGroup>
                    </Form.Group>
                </Col>
            </Row>
        </Form>
    );
}
