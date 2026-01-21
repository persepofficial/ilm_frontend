// purchase-order-bootstrap-ui/src/components/ApprovalRequestModal/index.tsx

"use client";

import React from "react";
import { Modal, Button, Table } from "react-bootstrap";
import { useApprovalRequestModal } from "../../hooks/useApprovalRequestModal";

export default function ApprovalRequestModal(props) {
    const dummyData = [
        {
            company: "ADR",
            number: "AD000345",
            product: "AirDoctor 3000 Filter Set",
            sku: "AD3000-FLTR",
            qty: "1,200",
            unit: "pcs",
            cost: 24.5,
            amount: 29400,
            reason: "Seasonal Reorder",
            inspectionDate: "2025-11-15",
            weeksOfInventory: 8,
            stockUntilReorder: "2025-12-10",
            stockUntilOut: "2026-01-02",
            leadtime: "45 days",
            factory: "Zhangzhou iHastek Inc",
            paymentTerm: "Net 30 Days",
            estPaymentWeek: "2025-W47",
        },
    ];

    const { show, onHide, rows, handleSend } = useApprovalRequestModal(props);

    return (
        <>
            <Modal show={show} onHide={onHide} fullscreen centered scrollable>
                <Modal.Header closeButton>
                    <Modal.Title>Send Approval Requests</Modal.Title>
                </Modal.Header>

                <Modal.Body>
                    <div
                        style={{
                            overflowX: "auto",
                            whiteSpace: "nowrap",
                            scrollbarWidth: "thin",
                        }}
                        className="mt-3"
                    >
                        <Table bordered hover className="align-middle">
                            <thead className="table-light">
                                <tr>
                                    <th className="text-center">
                                        <input type="checkbox" />
                                    </th>
                                    <th className="text-center">Company Code</th>
                                    <th className="text-center">Number</th>
                                    <th>SKU</th>
                                    <th>Assembly SKU</th>
                                    <th>Description</th>
                                    <th className="text-center">Quantity</th>
                                    <th className="text-center">Cost</th>
                                    <th className="text-center">Amount</th>
                                    <th className="text-start">Reason</th>
                                    <th className="text-center">Required Inspection Date</th>
                                    <th className="text-center">Weeks of Inventory</th>
                                    <th className="text-center">Stock Until Next Reorder Point</th>
                                    <th className="text-center">Stock Until Out of Stock</th>
                                    <th className="text-center">Leadtime</th>
                                    <th className="text-center">Factory</th>
                                    <th className="text-center">Payment Term</th>
                                    <th className="text-center">Estimated Payment Week</th>
                                </tr>
                            </thead>
                            <tbody>
                                {dummyData.map((row, idx) => (
                                    <tr key={idx}>
                                        <td className="text-center">
                                            <input type="checkbox" />
                                        </td>
                                        <td className="text-center">
                                            {row.company}
                                        </td>
                                        <td className="text-center">
                                            {row.number}
                                        </td>
                                        <td>{row.sku}</td>
                                        <td>{row.sku}</td>
                                        <td>{row.product}</td>
                                        <td className="text-center">{row.qty}</td>
                                        <td className="text-end">${row.cost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                        <td className="text-end">${row.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                        <td className="text-start">{row.reason}</td>
                                        <td className="text-center">{row.inspectionDate}</td>
                                        <td className="text-center">{row.weeksOfInventory}</td>
                                        <td className="text-center">{row.stockUntilReorder}</td>
                                        <td className="text-center">{row.stockUntilOut}</td>
                                        <td className="text-center">{row.leadtime}</td>
                                        <td className="text-center">{row.factory}</td>
                                        <td className="text-center">{row.paymentTerm}</td>
                                        <td className="text-center">{row.estPaymentWeek}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>

                    </div>


                </Modal.Body>

                <Modal.Footer>
                    <Button variant="secondary" onClick={onHide}>Cancel</Button>
                    <Button variant="primary" onClick={handleSend}>Send Approval Requests</Button>
                </Modal.Footer>
            </Modal>
        </>
    );
}
