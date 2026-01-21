// purchase-order-bootstrap-ui/src/components/FilterDrawer/index.tsx

"use client";
import React from "react";
import { Button, Offcanvas, Form, Row, Col, InputGroup } from "react-bootstrap";
import ChipSelectDropdown from "../ChipSelectDropdown";
import { fetchCompanyCodeListPageFn } from "@/lib/services/company_code";
import { fetchVendorListPageFn } from "@/lib/services/vendor";
import { fetchPaymentTermListPageFn } from "@/lib/services/payment_term";
import { fetchVendorCountryListPageFn } from "@/lib/services/vendor";
import { PurchaseOrderFilters } from "@/types/PurchaseOrderFilters";

type FilterDrawerProps = {
  accessToken?: string;
  show: boolean;
  onHide: () => void;
  filters: PurchaseOrderFilters;
  setFilters: React.Dispatch<React.SetStateAction<PurchaseOrderFilters>>;
  onFilter: () => void;
};

export default function FilterDrawer({
  accessToken,
  show,
  onHide,
  onFilter,
  filters,
  setFilters,
}: FilterDrawerProps) {

  return (
    <>

      {/* Right-Side Drawer */}
      <Offcanvas show={show} onHide={onHide} placement="end">
        <Offcanvas.Header closeButton>
          <Offcanvas.Title>Filter Purchase Orders</Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          <Form>

            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Search</Form.Label>
              <Form.Control
                type="text"
                placeholder="Search by number or vendor..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              />
            </Form.Group>

            {/* 🗓️ Order Date Range */}
            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Order Date Range</Form.Label>
              <div className="d-flex align-items-center gap-2">
                <Form.Control
                  type="date"
                  value={filters.order_date_from || ""}
                  onChange={(e) => {
                    setFilters({ ...filters, order_date_from: e.target.value })
                    // console.log('filters', filters)
                  }}
                />
                <span className="fw-semibold">to</span>
                <Form.Control
                  type="date"
                  value={filters.order_date_to || ""}
                  onChange={(e) =>
                    setFilters({ ...filters, order_date_to: e.target.value })
                  }
                />
              </div>
            </Form.Group>

            {/* 💰 Total Amount Range */}
            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Total Amount Range</Form.Label>
              <div className="d-flex align-items-center gap-2">
                <InputGroup>
                  <InputGroup.Text>$</InputGroup.Text>
                  <Form.Control
                    type="number"
                    placeholder="Min"
                    value={filters.total_amount_min || ""}
                    onChange={(e) =>
                      setFilters({ ...filters, total_amount_min: e.target.value })
                    }
                  />
                </InputGroup>

                <span className="fw-semibold">to</span>

                <InputGroup>
                  <InputGroup.Text>$</InputGroup.Text>
                  <Form.Control
                    type="number"
                    placeholder="Max"
                    value={filters.total_amount_max || ""}
                    onChange={(e) =>
                      setFilters({ ...filters, total_amount_max: e.target.value })
                    }
                  />
                </InputGroup>
              </div>
            </Form.Group>

            {/* ⚙️ Status */}
            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Status</Form.Label>
              <Form.Select
                value={filters.status || ""}
                onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              >
                <option value="">All</option>
                <option value="draft">Draft</option>
                <option value="proposed">Proposed</option>
                <option value="pending">Pending Approval</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="open">Open</option>
                <option value="closed">Closed</option>
              </Form.Select>
            </Form.Group>

            {/* ✅ Approved */}
            {/* 🏢 Company Code */}
            <Form.Group className="mb-3">

              <ChipSelectDropdown
                accessToken={accessToken}
                label="Company Codes"
                filterKey="company_code"
                filters={filters}
                setFilters={setFilters}
                fetchPageFn={fetchCompanyCodeListPageFn}
              />
            </Form.Group>

            {/* 👤 Vendor */}
            <Form.Group className="mb-3">

              <ChipSelectDropdown
                accessToken={accessToken}
                label="Vendor Name"
                filterKey="vendor"
                filters={filters}
                setFilters={setFilters}
                fetchPageFn={fetchVendorListPageFn}
              />
            </Form.Group>

            {/* 👤 PaymentTerm */}
            <Form.Group className="mb-3">

              <ChipSelectDropdown
                accessToken={accessToken}
                label="Payment Term"
                filterKey="payment_term"
                filters={filters}
                setFilters={setFilters}
                fetchPageFn={fetchPaymentTermListPageFn}
              />
            </Form.Group>

            {/* 👤 Country */}
            <Form.Group className="mb-3">

              <ChipSelectDropdown
                accessToken={accessToken}
                label="Country"
                filterKey="country"
                filters={filters}
                setFilters={setFilters}
                fetchPageFn={fetchVendorCountryListPageFn}
              />
            </Form.Group>

            {/* Action Buttons */}
            <Row>
              <Col>
                <Button
                  variant="secondary"
                  className="w-100"
                  onClick={() => setFilters({
                    order_date_from: "",
                    order_date_to: "",
                    total_amount_min: "",
                    total_amount_max: "",
                    search: "",
                    status: "",
                    company_code: [],
                    vendor: "",
                    country: [],
                  })}
                >
                  Reset
                </Button>
              </Col>
              <Col>
                <Button variant="primary" className="w-100" onClick={onFilter}>
                  Apply
                </Button>
              </Col>
            </Row>
          </Form>
        </Offcanvas.Body>
      </Offcanvas>
    </>
  );
}
