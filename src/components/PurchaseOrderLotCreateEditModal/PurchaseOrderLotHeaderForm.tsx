// purchase-order-bootstrap-ui/src/components/PurchaseOrderLotCreateEditModal/PurchaseOrderLotHeaderForm.tsx
// purchase-order-bootstrap-ui/src/components/PuchaseOrderLotCreateEditModal/PuchaseOrderLotHeaderForm.tsx
import React from "react";
import { Form, Row, Col, Button, InputGroup } from "react-bootstrap";
import { PurchaseOrderLotHeaderFormProps } from "@/types/PurchaseOrderLotHeaderFormProps";
import { getHeaderError } from '@/components/PuchaseOrderCreateEditModal/validatePurchaseOrderForm'

export function PurchaseOrderLotHeaderForm({ header, setHeader, validationErrors, openSearchModal, fetchOpenPurchaseOrders, fetchVendors, fetchUsers, fetchPaymentTerms, }: PurchaseOrderLotHeaderFormProps) {

    return (


        <Form>
            <Row className="mb-3">
                <Col md={10}></Col>
                <Col md={1}>
                    <Form.Label>Date</Form.Label>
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
            </Row>
            <Row className="mb-3">

                <Col md={2}>
                    <Form.Label>Purchase Order Number</Form.Label>
                    <Button
                        variant={`outline-primary  ${getHeaderError(validationErrors, "purchase_order") ? "border-danger" : ""}`}
                        size="sm"
                        className="w-100 text-start nowrap-ellipsis"
                        onClick={() => openSearchModal({
                            show: true,
                            title: "Select Purchase Order",
                            fetchPage: fetchOpenPurchaseOrders,
                            onSelect: (opt) => {
                                setHeader({
                                    ...header,
                                    purchase_order: opt.value,
                                    purchase_order_label: opt.label,
                                });
                            },
                        })}
                        disabled={header.purchase_order_disabled}
                    >
                        {header.purchase_order_label || "Select Purchase Order"}
                    </Button>


                    {getHeaderError(validationErrors, "purchase_order") && (
                        <div className="text-danger small">
                            {getHeaderError(validationErrors, "purchase_order")}
                        </div>
                    )}
                </Col>

                <Col md={2}>
                    <Form.Label>Lot Number</Form.Label>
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
                    <Form.Label>Status</Form.Label>
                    <Form.Select
                        value={header.status}
                        onChange={(e) => setHeader({ ...header, status: e.target.value })}
                    >
                        <option value="planned">Planned</option>
                        <option value="manufacturing">Manufacturing</option>
                        <option value="inspection">Inspection</option>
                        <option value="in_transit">In Transit</option>
                        <option value="customs">With Customs</option>
                        <option value="delivered">Delivered</option>
                        <option value="closed">Closed</option>
                    </Form.Select>

                </Col>

                <Col md={1}></Col>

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

            <Row className="mb-3">


                {/* Ports */}
                <Col md={2}>
                    <Form.Label>Port of Loading</Form.Label>
                    <Form.Control
                        type="text"
                        value={header.port_of_loading || ""}
                        onChange={(e) => setHeader({ ...header, port_of_loading: e.target.value })}
                        isInvalid={!!getHeaderError(validationErrors, "port_of_loading")}
                    />
                    {getHeaderError(validationErrors, "port_of_loading") && (
                        <div className="text-danger small">
                            {getHeaderError(validationErrors, "port_of_loading")}
                        </div>
                    )}
                </Col>

                <Col md={2}>
                    <Form.Label>Port of Delivery</Form.Label>
                    <Form.Control
                        type="text"
                        value={header.port_of_delivery || ""}
                        onChange={(e) => setHeader({ ...header, port_of_delivery: e.target.value })}
                        isInvalid={!!getHeaderError(validationErrors, "port_of_delivery")}
                    />
                    {getHeaderError(validationErrors, "port_of_delivery") && (
                        <div className="text-danger small">
                            {getHeaderError(validationErrors, "port_of_delivery")}
                        </div>
                    )}
                </Col>

                <Col md={2}>
                    <Form.Label>Destination Facility</Form.Label>
                    <Form.Control
                        type="text"
                        value={header.destination_facility || ""}
                        onChange={(e) => setHeader({ ...header, destination_facility: e.target.value })}
                        isInvalid={!!getHeaderError(validationErrors, "destination_facility")}
                    />


                    {getHeaderError(validationErrors, "destination_facility") && (
                        <div className="text-danger small">
                            {getHeaderError(validationErrors, "destination_facility")}
                        </div>
                    )}
                </Col>

                <Col md={1}></Col>

                <Col md={1}>
                    <Form.Label>Actual Inspection Date</Form.Label>
                    <Form.Control
                        type="date"
                        value={header.actual_inspection_date || ""}
                        onChange={(e) => setHeader({ ...header, actual_inspection_date: e.target.value })}
                        isInvalid={!!getHeaderError(validationErrors, "actual_inspection_date")}
                    />

                    {getHeaderError(validationErrors, "actual_inspection_date") && (
                        <div className="text-danger small">
                            {getHeaderError(validationErrors, "actual_inspection_date")}
                        </div>
                    )}
                </Col>

                <Col md={1}>
                    <Form.Label>Actual Departure</Form.Label>
                    <Form.Control
                        type="date"
                        value={header.actual_time_of_departure || ""}
                        onChange={(e) => setHeader({ ...header, actual_time_of_departure: e.target.value })}
                        isInvalid={!!getHeaderError(validationErrors, "actual_time_of_departure")}
                    />

                    {getHeaderError(validationErrors, "actual_time_of_departure") && (
                        <div className="text-danger small">
                            {getHeaderError(validationErrors, "actual_time_of_departure")}
                        </div>
                    )}
                </Col>

                <Col md={1}>
                    <Form.Label>Actual Arrival</Form.Label>
                    <Form.Control
                        type="date"
                        value={header.actual_time_of_arrival || ""}
                        onChange={(e) => setHeader({ ...header, actual_time_of_arrival: e.target.value })}
                        isInvalid={!!getHeaderError(validationErrors, "actual_time_of_arrival")}
                    />
                    {getHeaderError(validationErrors, "actual_time_of_arrival") && (
                        <div className="text-danger small">
                            {getHeaderError(validationErrors, "actual_time_of_arrival")}
                        </div>
                    )}
                </Col>

                <Col md={1}>
                    <Form.Group controlId="actual_freight_total">
                        <Form.Label>Actual Freight Total</Form.Label>

                        <InputGroup hasValidation>
                            <InputGroup.Text>$</InputGroup.Text>
                            <Form.Control
                                type="number"
                                value={header.actual_freight_total || "0.00"}
                                className="text-end"
                                onChange={(e) =>
                                    setHeader({
                                        ...header,
                                        actual_freight_total: e.target.value,
                                    })
                                }
                                isInvalid={!!getHeaderError(validationErrors, "actual_freight_total")}
                            />
                            <Form.Control.Feedback type="invalid">
                                {getHeaderError(validationErrors, "actual_freight_total")}
                            </Form.Control.Feedback>
                        </InputGroup>
                    </Form.Group>
                </Col>

                <Col md={1}>
                    <Form.Group controlId="actual_tariff_total">
                        <Form.Label>Actual Tariff Total</Form.Label>

                        <InputGroup hasValidation>
                            <InputGroup.Text>$</InputGroup.Text>
                            <Form.Control
                                type="number"
                                value={header.actual_tariff_total || "0.00"}
                                className="text-end"
                                onChange={(e) =>
                                    setHeader({
                                        ...header,
                                        actual_tariff_total: e.target.value,
                                    })
                                }
                                isInvalid={!!getHeaderError(validationErrors, "actual_tariff_total")}
                            />
                            <Form.Control.Feedback type="invalid">
                                {getHeaderError(validationErrors, "actual_tariff_total")}
                            </Form.Control.Feedback>
                        </InputGroup>
                    </Form.Group>
                </Col>

            </Row>

            <Row className="mb-3">

                <Col md={2}>
                    <Form.Label>BOL/Pro Number</Form.Label>
                    <Form.Control
                        type="text"
                        value={header.bol_number || ""}
                        onChange={(e) => setHeader({ ...header, bol_number: e.target.value })}
                        isInvalid={!!getHeaderError(validationErrors, "bol_number")}
                    />
                    {getHeaderError(validationErrors, "bol_number") && (
                        <div className="text-danger small">
                            {getHeaderError(validationErrors, "bol_number")}
                        </div>
                    )}
                </Col>

                <Col md={2}>
                    <Form.Label>Container Size</Form.Label>
                    <Form.Control
                        type="text"
                        value={header.container_size || ""}
                        onChange={(e) => setHeader({ ...header, container_size: e.target.value })}
                        isInvalid={!!getHeaderError(validationErrors, "container_size")}
                    />
                    {getHeaderError(validationErrors, "container_size") && (
                        <div className="text-danger small">
                            {getHeaderError(validationErrors, "container_size")}
                        </div>
                    )}
                </Col>

                <Col md={2}>
                    <Form.Label>Container</Form.Label>
                    <Form.Control
                        type="text"
                        value={header.container_number || ""}
                        onChange={(e) => setHeader({ ...header, container_number: e.target.value })}
                        isInvalid={!!getHeaderError(validationErrors, "container_size")}
                    />
                    {getHeaderError(validationErrors, "container_number") && (
                        <div className="text-danger small">
                            {getHeaderError(validationErrors, "container_number")}
                        </div>
                    )}
                </Col>
            </Row>
        </Form>
    );
}
