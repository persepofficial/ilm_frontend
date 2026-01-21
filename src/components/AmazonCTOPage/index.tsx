// purchase-order-bootstrap-ui/src/features/purcse_order/PurchaseOrderDetailPage/index.tsx
"use client";

import React, { useState } from "react";
import { Spinner, Form, Row, Col, ButtonGroup, Button, DropdownButton, Dropdown } from "react-bootstrap";
import { Funnel, Plus, Send } from "react-bootstrap-icons";
import { useSession } from "next-auth/react";
import useAmazonCTOPage from "@/components/AmazonCTOPage/"
import AmazonCTOImportWizard from "@/components/AmazonCTOImportWizard";

export default function AmazonCTOPage(props: any) {
    const [showImport, setShowImport] = useState(false);

    //   const {} = useAmazonCTOPage(props);

    return (
        <div className="container-fluid py-3">

            <h2 className="fw-semibold mb-2">Amazon CTO</h2>

            <p className="text-muted mb-4">View, filter, and manage all purchase orders.</p>

            <Row className="align-items-center mb-3 pb-2 border-bottom">

                <Col md="6">

                    {/* <Form.Control
                        type="text"
                        placeholder="Search by PO number, vendor, or company..."
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setPage(1);
                        }}
                    /> */}

                </Col>

                <Col md="6" className="text-end">
                    <ButtonGroup>
                        <Button variant="outline-primary" className="fw-semibold me-2" onClick={() => setShowImport(true)}>
                            Import Data
                        </Button>

                        {/* <Button variant={isDefaultFilters ? "primary" : "secondary"} className="fw-semibold px-4" onClick={() => setShowFilterDrawer(true)}>
                            <Funnel size={12} /> Filter
                        </Button> */}

                        <DropdownButton
                            as={ButtonGroup}
                            title="More Actions"
                            variant="primary"
                            id="dropdown-actions"
                            align="end"
                        >
                            <Dropdown.Item>Import Data</Dropdown.Item>
                            <Dropdown.Divider />
                            <Dropdown.Item>Print Purchase Orders</Dropdown.Item>
                        </DropdownButton>
                    </ButtonGroup>
                </Col>

            </Row>
            <AmazonCTOImportWizard show={showImport} onHide={() => setShowImport(false)} />
        </div>
    );
}
