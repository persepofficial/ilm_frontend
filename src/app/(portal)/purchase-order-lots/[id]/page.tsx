"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { useSession } from "next-auth/react";
import {
  Spinner,
  Card,
  Row,
  Col,
  Badge,
  Button,
  ButtonGroup,
  Tabs,
  Tab,
  Dropdown,
  DropdownButton, Form
} from "react-bootstrap";
import PurchaseOrderCreateEditModal from "@/components/PuchaseOrderCreateEditModal";
import PurchaseOrderLotCreateEditModal from "@/components/PPP/PuchaseOrderLotCreateEditModal";
import { Eye, Pencil, Trash2 } from "lucide-react";

import DataTable, { TableColumn } from "react-data-table-component";

interface PurchaseOrderLot {
  id?: number;                      // only exists when editing
  purchase_order?: number;           // foreign key reference
  purchase_order_number?: string;
  number?: string;
  date?: string;
  status: string

  // Shipping / logistics
  port_of_loading?: string;
  port_of_delivery?: string;
  destination_facility?: string;
  container_size?: string;
  bol_number?: string;

  // Estimated & expected
  estimated_inspection_date?: string;
  expected_time_of_departure?: string;
  expected_time_of_arrival?: string;
  estimated_freight_total?: number | string | null;
  estimated_tariff_total?: number | string | null;

  // Actuals
  inspection_date?: string;
  actual_time_of_departure?: string;
  actual_time_of_arrival?: string;
  actual_freight_total?: number | string | null;
  actual_tariff_total?: number | string | null;

  // Totals
  total_amount?: number | string | null;

  // Admin
  remarks?: string;
}

export function PurchaseOrderLotsTable({
  lots,
  onView,
  onEdit,
  onDelete,
}: {
  lots: PurchaseOrderLot[];
  onView: (lot: PurchaseOrderLot) => void;
  onEdit: (lot: PurchaseOrderLot) => void;
  onDelete: (lot: PurchaseOrderLot) => void; // ✅ added type
}) {
  const [filterText, setFilterText] = useState("");


  const filteredLots = lots.filter(
    (lot) =>
      lot.number?.toLowerCase().includes(filterText.toLowerCase()) ||
      lot.status?.toLowerCase().includes(filterText.toLowerCase()) ||
      lot.port_of_loading?.toLowerCase().includes(filterText.toLowerCase()) ||
      lot.port_of_delivery?.toLowerCase().includes(filterText.toLowerCase())
  );

  const columns: TableColumn<PurchaseOrderLot>[] = useMemo(
    () => [
      {
        name: "Actions",
        cell: (row) => (
          <div className="text-center">
            <Button
              variant="link"
              className="p-0 text-decoration-none me-1"
              title="View Lot"
              onClick={() => onView(row)}
            >
              <Eye size={16} />
            </Button>
            <span className="mx-1 text-muted">•</span>
            <Button
              variant="link"
              className="p-0 text-decoration-none"
              title="Edit Lot"
              onClick={() => onEdit(row)}
            >
              <Pencil size={16} />
            </Button>
            <span className="mx-1 text-muted">•</span>
            <Button
              variant="link"
              className="p-0 text-decoration-none"
              title="Delete Lot"
              onClick={() => onDelete(row)} // ✅ now defined
            >
              <Trash2 size={16} />
            </Button>
          </div>
        ),
        // center: true,
      },
      {
        name: "Lot Number",
        selector: (row) => row.number,
        sortable: true,
        width: "200px",
      },
      {
        name: "Status",
        selector: (row) => row.status,
        sortable: true,
        cell: (row) => (
          <span className="text-capitalize">{row.status || "—"}</span>
        ),
        width: "200px",
      },
      {
        name: "Date",
        selector: (row) => row.date || "",
        sortable: true,
      },
      {
        name: "Port of Loading",
        selector: (row) => row.port_of_loading || "",
        sortable: true,
      },
      {
        name: "Port of Delivery",
        selector: (row) => row.port_of_delivery || "",
        sortable: true,
      },
      {
        name: "Destination Facility",
        selector: (row) => row.destination_facility || "",
        sortable: true,
      },
      {
        name: "Container Size",
        selector: (row) => row.container_size || "",
        sortable: true,
      },
      {
        name: "BOL/PRO Number",
        selector: (row) => row.bol_number || "",
        sortable: true,
      },
      {
        name: "Estimated Inspection Date",
        selector: (row) => row.estimated_inspection_date || "",
        sortable: true,
      },
      {
        name: "Estimated Time of Departure",
        selector: (row) => row.expected_time_of_departure || "",
        sortable: true,
      },
      {
        name: "Estimated Time of Arrival",
        selector: (row) => row.expected_time_of_arrival || "",
        sortable: true,
      },
      {
        name: "Estimated Freight",
        selector: (row) => row.estimated_freight_total || "",
        sortable: true,
      },
      {
        name: "Estimated Tariff",
        selector: (row) => row.estimated_tariff_total || "",
        sortable: true,
      },
      {
        name: "Remarks",
        selector: (row) => row.remarks || "",
        width: "400px",
      },
    ],
    [onView, onEdit, onDelete] // ✅ include onDelete dependency
  );

  return (
    <div className="mt-3">
      {/* 🔍 Search Bar */}
      <div className="d-flex justify-content-between align-items-center mb-2">
        <Form.Control
          type="text"
          placeholder="Search lots..."
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
          style={{ width: "250px" }}
        />
      </div>

      {/* 📋 DataTable */}
      <DataTable
        columns={columns}
        data={filteredLots}
        pagination
        highlightOnHover
        striped
        dense
        persistTableHead
        noDataComponent="No purchase order lots found."
        defaultSortFieldId="number"
      />
    </div>
  );
}


export default function PurchaseOrderDetail() {
  const router = useRouter();
  const { id } = useParams();
  const { data: session, status } = useSession();
  const accessToken = session?.accessToken;
  const [activeTab, setActiveTab] = useState("details");
  const [purchase_order, setPurchaseOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showPurchaseOrderCreateEditModal, setShowPurchaseOrderCreateEditModal] = useState(false);
  const [showPurchaseOrderLotCreateEditModal, setShowPurchaseOrderLotCreateEditModal] = useState(false);
  const [purchaseOrderLotCreateEditModalMode, setPurchaseOrderLotCreateEditModalMode] = useState("create");
  const [purchaseOrderLotCreateEditModalLotId, setPurchaseOrderLotCreateEditModalLotId] = useState(null);

  const handleDeleteLot = async (lot: any) => {
    if (!window.confirm(`Are you sure you want to delete lot "${lot.number}"?`)) return;

    try {
      const res = await apiFetch(
        `/purchase-orders/${po.id}/purchase-order-lot/${lot.id}/`,
        accessToken,
        { method: "DELETE" }
      );

      // ✅ Handle 204 or null response safely
      if (res === null || res === undefined) {
        console.info(`Lot ${lot.number} deleted successfully (204 No Content).`);
      }

      // ✅ Refresh the PO details after delete
      await fetchPurchaseOrderDetail();
      alert(`Lot ${lot.number} deleted successfully.`);
    } catch (err: any) {
      console.error("❌ Failed to delete lot:", err);
      alert(`Failed to delete lot: ${err.message || "Please try again."}`);
    }
  };


  const fetchPurchaseOrderDetail = async () => {
    try {
      setLoading(true);
      const result = await apiFetch(`/purchase-orders/${id}/`, accessToken);
      setPurchaseOrder(result);
    } catch (err: any) {
      console.error("❌ Failed to fetch PO detail:", err);
      setError("Unable to load purchase order details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === "authenticated" && id) fetchPurchaseOrderDetail();

  }, [id, accessToken, status]);

  if (loading || status === "loading")
    return (
      <div className="text-center py-5">
        <Spinner animation="border" />
        <p className="mt-2">Loading purchase order...</p>
      </div>
    );

  if (error)
    return (
      <div className="text-center text-danger py-5">
        <p>{error}</p>
        <Button variant="primary" onClick={() => router.push("/purchase-orders")}>
          ← Back to list
        </Button>
      </div>
    );

  if (!purchase_order)
    return (
      <div className="text-center text-muted py-5">
        <p>No purchase order found.</p>
        <Button variant="primary" onClick={() => router.push("/purchase-orders")}>
          ← Back to list
        </Button>
      </div>
    );

  const po = purchase_order;
  const totalPaid = useMemo(() => {
    const transactions = po?.transactions || [];
    return transactions.reduce((sum: number, t: any) => {
      if (t?.type === "payment") {
        return sum + Number(t.total_amount || 0);
      }
      return sum;
    }, 0);
  }, [po?.transactions]);


  return (
    <div className="p-4">
      <Card className="shadow-sm mb-5">
        <Card.Header className="border-bottom py-3 px-4 d-flex justify-content-between align-items-center">
          <div>
            <h5 className="fw-semibold mb-1">
              Purchase Order <span className="text-muted">#{po.number}</span>
            </h5>
            <div>
              <span className="text-secondary">
                {po.vendor?.display_name || po.vendor?.name || "Unknown Vendor"} •{" "}
              </span>
              <Badge
                bg={
                  po.status === "approved"
                    ? "success"
                    : po.status === "pending"
                      ? "warning"
                      : "secondary"
                }
              >
                {po.status?.toUpperCase() || "N/A"}
              </Badge>
            </div>
          </div>

          <ButtonGroup size="sm">
            <Button variant="primary" onClick={() => router.push("/purchase-orders")}>
              ← Back
            </Button>
            {/* ✅ Add a Dropdown to the same group */}
            <DropdownButton
              as={ButtonGroup}
              title="More"
              variant="primary"
              id="dropdown-actions"
              align="end"
            >
              <Dropdown.Item onClick={() => setShowPurchaseOrderCreateEditModal(true)}>
                Edit Purchase Order
              </Dropdown.Item>
              <Dropdown.Divider />
              <Dropdown.Item onClick={() => alert("Export to PDF")}>
                Upload Document(s)
              </Dropdown.Item>
              <Dropdown.Item onClick={() => alert("Export to PDF")}>
                Export Purcahse Order to PDF
              </Dropdown.Item>
              <Dropdown.Divider />
              <Dropdown.Item onClick={() => alert("Send for Approval")}>
                Send for Approval
              </Dropdown.Item>
              <Dropdown.Divider />
              <Dropdown.Item className="" onClick={() => {
                setPurchaseOrderLotCreateEditModalMode("create");
                setShowPurchaseOrderLotCreateEditModal(true);
              }}>
                Create Purchase Order Lot
              </Dropdown.Item>
              <Dropdown.Divider />
              <Dropdown.Item className="" onClick={() => alert("Archive PO")}>
                Create Purchase Invoice
              </Dropdown.Item>
              <Dropdown.Item className="" onClick={() => alert("Archive PO")}>
                Create Purchase Credit
              </Dropdown.Item>
              <Dropdown.Item className="" onClick={() => alert("Archive PO")}>
                Create Payment
              </Dropdown.Item>
              <Dropdown.Divider />
              <Dropdown.Item className="" onClick={() => alert("Archive PO")}>
                Create Transfer
              </Dropdown.Item>
              <Dropdown.Item className="" onClick={() => alert("Archive PO")}>
                Create NOR
              </Dropdown.Item>

            </DropdownButton>

            <Button variant="primary">Delete</Button>
          </ButtonGroup>
        </Card.Header>

        <Card.Body>
          <div className="row">
            {/* GENERAL SECTION */}
            <div className="col-6 mb-3">
              <div className="bg-light border rounded px-3 py-2 fw-semibold mb-3">
                GENERAL
              </div>

              <div className="row mb-2 align-items-center">
                <label className="col-4 text-muted mb-0 ps-4">Number:</label>
                <div className="col-8 fw-semibold">{po.number || "—"}</div>
              </div>

              <div className="row mb-2 align-items-center">
                <label className="col-4 text-muted mb-0 ps-4">Company Code:</label>
                <div className="col-8 fw-semibold">
                  {po.company_code?.code || po.company_code?.name || "—"}
                </div>
              </div>

              <div className="row mb-2 align-items-center">
                <label className="col-4 text-muted mb-0 ps-4">Order Date:</label>
                <div className="col-8 fw-semibold">
                  {po.order_date ? new Date(po.order_date).toLocaleDateString() : "—"}
                </div>
              </div>

              <div className="row mb-2 align-items-center">
                <label className="col-4 text-muted mb-0 ps-4">Posting Date:</label>
                <div className="col-8 fw-semibold">
                  {po.posting_date ? new Date(po.posting_date).toLocaleDateString() : "—"}
                </div>
              </div>

              <div className="row mb-2 align-items-center">
                <label className="col-4 text-muted mb-0 ps-4">Payment Terms:</label>
                <div className="col-8 fw-semibold">{po.payment_terms?.code || "—"}</div>
              </div>

              <div className="row mb-2 align-items-center">
                <label className="col-4 text-muted mb-0 ps-4">Status:</label>
                <div className="col-8 fw-semibold">{po.status_display || "—"}</div>
              </div>

              {po.approved_remark && (
                <div className="row mb-2 align-items-center">
                  <label className="col-4 text-muted mb-0 ps-4">Approved Remark:</label>
                  <div className="col-8 fw-semibold">{po.approved_remark}</div>
                </div>
              )}
            </div>

            {/* ESTIMATES SECTION */}
            <div className="col-6 mb-3">
              <div className="bg-light border rounded px-3 py-2 fw-semibold mb-3">
                ESTIMATES
              </div>

              <div className="row mb-2 align-items-center">
                <label className="col-4 text-muted mb-0 ps-4">Analysis:</label>
                <div className="col-8 fw-semibold">
                  View
                </div>
              </div>

              <div className="row mb-2 align-items-center">
                <label className="col-4 text-muted mb-0 ps-4">Estimated Inspection Date:</label>
                <div className="col-8 fw-semibold">
                  {po.estimated_inspection_date
                    ? new Date(po.estimated_inspection_date).toLocaleDateString()
                    : "—"}
                </div>
              </div>

              <div className="row mb-2 align-items-center">
                <label className="col-4 text-muted mb-0 ps-4">Estimated Departure Date:</label>
                <div className="col-8 fw-semibold">
                  {po.expected_time_of_departure
                    ? new Date(po.expected_time_of_departure).toLocaleDateString()
                    : "—"}
                </div>
              </div>

              <div className="row mb-2 align-items-center">
                <label className="col-4 text-muted mb-0 ps-4">Estimated Arrival Date:</label>
                <div className="col-8 fw-semibold">
                  {po.expected_time_of_arrival
                    ? new Date(po.expected_time_of_arrival).toLocaleDateString()
                    : "—"}
                </div>
              </div>

              <div className="row mb-2 align-items-center">
                <label className="col-4 text-muted mb-0 ps-4">Est. Freight Total:</label>
                <div className="col-8 fw-semibold">
                  ${Number(po.estimated_freight_total || 0).toLocaleString()}
                </div>
              </div>

              <div className="row mb-2 align-items-center">
                <label className="col-4 text-muted mb-0 ps-4">Est. Tariff Total:</label>
                <div className="col-8 fw-semibold">
                  ${Number(po.estimated_tariff_total || 0).toLocaleString()}
                </div>
              </div>
            </div>

            {/* VENDOR SECTION */}
            <div className="col-6 mb-3">
              <div className="bg-light border rounded px-3 py-2 fw-semibold mb-3">VENDOR</div>

              <div className="row mb-2 align-items-center">
                <label className="col-4 text-muted mb-0 ps-4">Vendor Ref:</label>
                <div className="col-8 fw-semibold">{po.vendor?.number || "—"}</div>
              </div>

              <div className="row mb-2 align-items-center">
                <label className="col-4 text-muted mb-0 ps-4">Vendor Name:</label>
                <div className="col-8 fw-semibold">{po.vendor?.display_name || "—"}</div>
              </div>

              <div className="row mb-2 align-items-center">
                <label className="col-4 text-muted mb-0 ps-4">Adress:</label>
                <div className="col-8 fw-semibold">{po.vendor?.address_line1 || "—"}</div>
              </div>

              <div className="row mb-2 align-items-center">
                <label className="col-4 text-muted mb-0 ps-4">Adress 2:</label>
                <div className="col-8 fw-semibold">{po.vendor?.address_line2 || "—"}</div>
              </div>

              <div className="row mb-2 align-items-center">
                <label className="col-4 text-muted mb-0 ps-4">City:</label>
                <div className="col-8 fw-semibold">{po.vendor?.city || "—"}</div>
              </div>

              <div className="row mb-2 align-items-center">
                <label className="col-4 text-muted mb-0 ps-4">Province:</label>
                <div className="col-8 fw-semibold">{po.vendor?.state || "—"}</div>
              </div>

              <div className="row mb-2 align-items-center">
                <label className="col-4 text-muted mb-0 ps-4">Postal Code:</label>
                <div className="col-8 fw-semibold">{po.vendor?.postal_code || "—"}</div>
              </div>

              <div className="row mb-2 align-items-center">
                <label className="col-4 text-muted mb-0 ps-4">Country:</label>
                <div className="col-8 fw-semibold">{po.vendor?.country || "—"}</div>
              </div>
            </div>

            {/* ACTUALS SECTION */}
            <div className="col-6 mb-3">
              <div className="bg-light border rounded px-3 py-2 fw-semibold mb-3">ACTUALS</div>

              <div className="row mb-2 align-items-center">
                <label className="col-4 text-muted mb-0 ps-4">Actual Freight:</label>
                <div className="col-8 fw-semibold">
                  ${Number(po.actual_freight_total || 0).toLocaleString()}
                </div>
              </div>

              <div className="row mb-2 border-bottom pb-2 align-items-center">
                <label className="col-4 text-muted mb-0 ps-4">Actual Tariff:</label>
                <div className="col-8 fw-semibold">
                  ${Number(po.actual_tariff_total || 0).toLocaleString()}
                </div>
              </div>

              <div className="row mb-2 border-bottom pb-2 align-items-center">
                <label className="col-4 text-muted mb-0 ps-4">Total Value:</label>
                <div className="col-8 fw-semibold">
                  ${Number(po.actual_tariff_total || 0).toLocaleString()}
                </div>
              </div>

              <div className="row mb-2 align-items-center">
                <label className="col-4 text-muted mb-0 ps-4">Total Invoiced:</label>
                <div className="col-8 fw-semibold">
                  ${Number(po.actual_tariff_total || 0).toLocaleString()}
                </div>
              </div>

              <div className="row mb-2 align-items-center">
                <label className="col-4 text-muted mb-0 ps-4">Total Paid:</label>
                <div className="col-8 fw-semibold">
                  ${Number(totalPaid || 0).toLocaleString()}
                </div>
              </div>

              <div className="row mb-2  border-bottom pb-2 align-items-center">
                <label className="col-4 text-muted mb-0 ps-4">Total Balance:</label>
                <div className="col-8 fw-semibold">
                  ${Number(po.actual_tariff_total || 0).toLocaleString()}
                </div>
              </div>

              <div className="row mb-2  border-bottom pb-2 align-items-center">
                <label className="col-4 text-muted mb-0 ps-4">Total Received:</label>
                <div className="col-8 fw-semibold">
                  ${Number(po.actual_tariff_total || 0).toLocaleString()}
                </div>
              </div>




            </div>
          </div>

          {/* LINE ITEMS */}
          <div className="row">
            <div className="col-12">
              {/* <div className="fw-semibold pb-2 mb-3 mt-5 border-bottom">Line Items</div> */}


              <div className="bg-light border rounded px-3 py-2 fw-semibold mb-3">
                LINE ITEMS
              </div>


              {po.line_items?.length ? (
                <table className="table table-striped table-sm mb-0">
                  <thead>
                    <tr>
                      <th>Type</th>
                      <th>No.</th>
                      <th>Location Code</th>
                      <th>Description</th>
                      <th>HTS Code</th>
                      <th>Qty</th>
                      <th>Unit Cost</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {po.line_items.map((item: any, i: number) => (
                      <tr key={i}>
                        <td>{item.line_type === "gl_account" ? "G/L Account" : "Item"}</td>
                        <td>{item.item_number || item.gl_account_number + " - " + item.gl_account_display_name || "—"}</td>
                        <td>
                          {item.location_code_code ||
                            item.location_code?.display_name ||
                            item.location_code ||
                            "—"}
                        </td>
                        <td>{item.description || "—"}</td>
                        <td>{item.hts_code || "—"}</td>
                        <td>{item.quantity || 0}</td>
                        <td>${Number(item.direct_unit_cost || 0).toLocaleString()}</td>
                        <td>
                          $
                          {(
                            Number(item.quantity || 0) * Number(item.direct_unit_cost || 0)
                          ).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="text-muted mb-0">No line items found.</p>
              )}

            </div>
          </div>
        </Card.Body>
      </Card>
      <Card className="shadow-sm mb-5">
        <Card.Body>
          <Tabs
            id="purchase-order-tabs"
            activeKey={activeTab}
            onSelect={(k) => setActiveTab(k || "details")}
            className="mb-3"
            justify
          >
            <Tab eventKey="details" title="PURCHASE ORDER LOTS">
              {/* --- Details Content --- */}
              <div className="p-3">
                {po.lots.length > 0 ?
                  <PurchaseOrderLotsTable
                    lots={po.lots}
                    onView={(lot) => { }}
                    onEdit={(lot) => {
                      setPurchaseOrderLotCreateEditModalLotId(lot.id);
                      setPurchaseOrderLotCreateEditModalMode("edit");
                      setShowPurchaseOrderLotCreateEditModal(true);
                    }}
                    onDelete={handleDeleteLot}  // ✅ new
                  />
                  :
                  <div className="text-center py-5">
                    <p>No Purchase Order Lots have been created yet</p>
                    <Button variant="primary">Create New</Button>
                  </div>
                }
              </div>
            </Tab>

            <Tab eventKey="lines" title="TRANSACTIONS">
              {/* --- Line Items Table --- */}
              <div className="p-3">
                {po?.tranasactions?.length > 0 ?
                  <PurchaseOrderLotsTable
                    lots={po.lots}
                    onView={(lot) => { }}
                    onEdit={(lot) => {
                      setPurchaseOrderLotCreateEditModalLotId(lot.id);
                      setPurchaseOrderLotCreateEditModalMode("edit");
                      setShowPurchaseOrderLotCreateEditModal(true);
                    }}
                    onDelete={handleDeleteLot}  // ✅ new
                  />
                  :
                  <div className="text-center py-5">
                    <p>No Tranactions have been created yet</p>
                    <Button variant="primary">Add the First One!</Button>
                  </div>
                }
              </div>
            </Tab>

            <Tab eventKey="lots" title="TRANSFERS/NOTICE OF RECEIPTS">
              {/* --- PO Lots Content --- */}
              <div className="p-3">
                {po?.item_ledger_entries?.length > 0 ?
                  <PurchaseOrderLotsTable
                    lots={po.lots}
                    onView={(lot) => { }}
                    onEdit={(lot) => {
                      setPurchaseOrderLotCreateEditModalLotId(lot.id);
                      setPurchaseOrderLotCreateEditModalMode("edit");
                      setShowPurchaseOrderLotCreateEditModal(true);
                    }}
                    onDelete={handleDeleteLot}  // ✅ new
                  />
                  :
                  <div className="text-center py-5">
                    <p>No Inventory Activity has been added yet</p>
                    <Button variant="primary">Record Activity</Button>
                  </div>
                }
              </div>
            </Tab>

            <Tab eventKey="notes" title="DOCUMENTS">
              {/* --- Notes / Remarks --- */}
              <div className="p-3">
                <h5>Remarks</h5>
                <textarea
                  className="form-control"
                  placeholder="Enter notes or approval remarks..."
                  rows={4}
                />
              </div>
            </Tab>
          </Tabs>
        </Card.Body>
      </Card>



      {/* PurchaseOrderCreateEditModal */}
      <PurchaseOrderCreateEditModal
        show={showPurchaseOrderCreateEditModal}
        onHide={() => setShowPurchaseOrderCreateEditModal(false)}
        mode="edit"
        initialHeader={po}
        initialLineItems={po.line_items}
        onSaved={fetchPurchaseOrderDetail}
      />



      {/* Edit Modal */}
      <PurchaseOrderLotCreateEditModal
        show={showPurchaseOrderLotCreateEditModal}
        onHide={() => setShowPurchaseOrderLotCreateEditModal(false)}
        mode={purchaseOrderLotCreateEditModalMode}
        purchaseOrderId={po.id}
        purchaseOrderLotId={purchaseOrderLotCreateEditModalLotId}
        onSaved={async () => {
          // ✅ Refresh PO details after save
          await fetchPurchaseOrderDetail();
          // ✅ Close the modal after refresh
          setShowPurchaseOrderLotCreateEditModal(false);
        }}
      />
    </div >
  );
}
