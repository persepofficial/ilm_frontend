// purchase-order-bootstrap-ui/src/features/purcse_order/PurchaseOrderDetailPage/BodySection.tsx
"use client";

import React from "react";
import { Card } from "react-bootstrap";

type BodySectionProps = {
  purchaseOrder: any;
};

export function BodySection({ purchaseOrder }: BodySectionProps) {
  return (
    <Card.Body>
      <div className="row">
        {/* --- GENERAL --- */}
        <div className="col-6 mb-3">
          <div className="bg-light border rounded px-3 py-2 fw-semibold mb-3">
            GENERAL
          </div>

          <div className="row mb-2">
            <label className="col-4 text-muted mb-0 ps-4">Number:</label>
            <div className="col-8 fw-semibold">{purchaseOrder?.number}</div>
          </div>

          <div className="row mb-2">
            <label className="col-4 text-muted mb-0 ps-4">Company Code:</label>
            <div className="col-8 fw-semibold">{purchaseOrder?.company_code.code}</div>
          </div>

          <div className="row mb-2">
            <label className="col-4 text-muted mb-0 ps-4">Order Date:</label>
            <div className="col-8 fw-semibold">{purchaseOrder?.order_date}</div>
          </div>

          <div className="row mb-2">
            <label className="col-4 text-muted mb-0 ps-4">Payment Terms:</label>
            <div className="col-8 fw-semibold">{purchaseOrder?.payment_terms?.code || "—"}</div>
          </div>

          <div className="row mb-2">
            <label className="col-4 text-muted mb-0 ps-4">Status:</label>
            <div className="col-8 fw-semibold">{purchaseOrder?.status_display}</div>
          </div>

          <div className="row mb-2">
            <label className="col-4 text-muted mb-0 ps-4">Assigned To:</label>
            <div className="col-8 fw-semibold">{purchaseOrder?.assigned_user.full_name}</div>
          </div>

          <div className="row mb-2">
            <label className="col-4 text-muted mb-0 ps-4">Approved By:</label>
            <div className="col-8 fw-semibold">{purchaseOrder?.approved_by_display?.full_name || "—"}</div>
          </div>

          <div className="row mb-2 align-items-center">
            <label className="col-4 text-muted mb-0 ps-4">Approved Remark:</label>
            <div className="col-8 fw-semibold">{purchaseOrder?.approved_remark || "—"}</div>
          </div>
        </div>

        {/* ESTIMATES */}
        <div className="col-6 mb-3">
          <div className="bg-light border rounded px-3 py-2 fw-semibold mb-3">ESTIMATES</div>

          <div className="row mb-2 align-items-center">
            <label className="col-4 text-muted mb-0 ps-4">Analysis:</label>
            <div className="col-8 fw-semibold">View</div>
          </div>

          <div className="row mb-2 align-items-center">
            <label className="col-4 text-muted mb-0 ps-4">Estimated Inspection Date:</label>
            <div className="col-8 fw-semibold">
              {purchaseOrder?.estimated_inspection_date ? purchaseOrder?.estimated_inspection_date : "—"}
            </div>
          </div>

          <div className="row mb-2 align-items-center">
            <label className="col-4 text-muted mb-0 ps-4">Estimated Departure Date:</label>
            <div className="col-8 fw-semibold">
              {purchaseOrder?.expected_time_of_departure ? purchaseOrder?.expected_time_of_departure : "—"}
            </div>
          </div>

          <div className="row mb-2 align-items-center">
            <label className="col-4 text-muted mb-0 ps-4">Estimated Payment Date:</label>
            <div className="col-8 fw-semibold">
              {purchaseOrder?.expected_time_of_arrival ? purchaseOrder?.expected_payment_date : "—"}
            </div>
          </div>

          <div className="row mb-2 align-items-center">
            <label className="col-4 text-muted mb-0 ps-4">Estimated Arrival Date:</label>
            <div className="col-8 fw-semibold">
              {purchaseOrder?.expected_time_of_arrival ? purchaseOrder?.expected_time_of_arrival : "—"}
            </div>
          </div>

          <div className="row mb-2 align-items-center">
            <label className="col-4 text-muted mb-0 ps-4">Est. Freight Total:</label>
            <div className="col-8 fw-semibold">${Number(purchaseOrder?.estimated_freight_total || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
          </div>

          <div className="row mb-2 align-items-center">
            <label className="col-4 text-muted mb-0 ps-4">Est. Tariff Total:</label>
            <div className="col-8 fw-semibold">${Number(purchaseOrder?.estimated_tariff_total || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
          </div>
        </div>

        {/* VENDOR */}
        <div className="col-6 mb-3">
          <div className="bg-light border rounded px-3 py-2 fw-semibold mb-3">VENDOR</div>

          <div className="row mb-2 align-items-center">
            <label className="col-4 text-muted mb-0 ps-4">Vendor Ref:</label>
            <div className="col-8 fw-semibold">{purchaseOrder?.vendor?.number || "—"}</div>
          </div>

          <div className="row mb-2 align-items-center">
            <label className="col-4 text-muted mb-0 ps-4">Vendor Name:</label>
            <div className="col-8 fw-semibold">{purchaseOrder?.vendor?.display_name || "—"}</div>
          </div>

          <div className="row mb-2 align-items-center">
            <label className="col-4 text-muted mb-0 ps-4">Address:</label>
            <div className="col-8 fw-semibold">{purchaseOrder?.vendor?.address_line1 || "—"}</div>
          </div>

          <div className="row mb-2 align-items-center">
            <label className="col-4 text-muted mb-0 ps-4">Address 2:</label>
            <div className="col-8 fw-semibold">{purchaseOrder?.vendor?.address_line2 || "—"}</div>
          </div>

          <div className="row mb-2 align-items-center">
            <label className="col-4 text-muted mb-0 ps-4">City:</label>
            <div className="col-8 fw-semibold">{purchaseOrder?.vendor?.city || "—"}</div>
          </div>

          <div className="row mb-2 align-items-center">
            <label className="col-4 text-muted mb-0 ps-4">Province:</label>
            <div className="col-8 fw-semibold">{purchaseOrder?.vendor?.state || "—"}</div>
          </div>

          <div className="row mb-2 align-items-center">
            <label className="col-4 text-muted mb-0 ps-4">Postal Code:</label>
            <div className="col-8 fw-semibold">{purchaseOrder?.vendor?.postal_code || "—"}</div>
          </div>

          <div className="row mb-2 align-items-center">
            <label className="col-4 text-muted mb-0 ps-4">Country:</label>
            <div className="col-8 fw-semibold">{purchaseOrder?.vendor?.country || "—"}</div>
          </div>
        </div>

        {/* ACTUALS */}
        <div className="col-6 mb-3">
          <div className="bg-light border rounded px-3 py-2 fw-semibold mb-3">ACTUALS</div>

          <div className="row mb-2 pb-2 align-items-center">
            <label className="col-4 text-muted mb-0 ps-4">Total Amount:</label>
            <div className="col-8 fw-semibold">${Number(purchaseOrder?.total_amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
          </div>

          <div className="row mb-2 pb-2 align-items-center">
            <label className="col-4 text-muted mb-0 ps-4">Total Alocated to Lots:</label>
            <div className="col-8 fw-semibold">${Number(purchaseOrder?.total_allocated_to_lots || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{" "}
              ({(Number(purchaseOrder?.total_allocated_to_lots || 0) / Number(purchaseOrder?.total_amount || 0) * 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%)
            </div>
          </div>

          <div className="row mb-2 pb-2 align-items-center">
            <label className="col-4 text-muted mb-0 ps-4">Total Invoiced:</label>
            {/* <div className="col-8 fw-semibold">${Number(totalInvoiced || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div> */}
            <div className="col-8 fw-semibold">${Number(purchaseOrder?.total_invoiced || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
          </div>

          <div className="row mb-2 pb-2 align-items-center">
            <label className="col-4 text-muted mb-0 ps-4">Total Paid:</label>
            <div className="col-8 fw-semibold">${Number(purchaseOrder?.total_paid || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
          </div>

          <div className="row mb-2 pb-2 align-items-center">
            <label className="col-4 text-muted mb-0 ps-4">Total Open Credit Memos:</label>
            <div className="col-8 fw-semibold">${Number(purchaseOrder?.total_open_credit_memos || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
          </div>

          <div className="row mb-2 pb-2 align-items-center">
            <label className="col-4 text-muted mb-0 ps-4">Total Balance:</label>
            <div className="col-8 fw-semibold">${Number(purchaseOrder?.total_balance || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
          </div>

          <div className="row mb-2 pb-2 align-items-center">
            <label className="col-4 text-muted mb-0 ps-4">Total Received:</label>
            <div className="col-8 fw-semibold">${Number(purchaseOrder?.total_received || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
          </div>

          <div className="row mb-2 pb-2 align-items-center">
            <label className="col-4 text-muted mb-0 ps-4">Actual Freight Total:</label>
            <div className="col-8 fw-semibold">${Number(purchaseOrder?.actual_freight_total || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
          </div>

          <div className="row mb-2 pb-2 align-items-center">
            <label className="col-4 text-muted mb-0 ps-4">Actual Tariff Total:</label>
            <div className="col-8 fw-semibold">${Number(purchaseOrder?.actual_tariff_total || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
          </div>

        </div>
      </div>



      {/* LINE ITEMS */}
      <div className="bg-light border rounded px-3 py-2 fw-semibold mb-3">LINE ITEMS</div>
      <div className="row">
        <div className="col-12">

          {purchaseOrder?.line_items?.length ? (
            <table className="table table-sm mb-0">
              <thead>
                <tr>
                  <th className="text-center">Type</th>
                  <th className="text-center">No.</th>
                  <th className="text-center">Assembly No.</th>
                  <th className="text-center">Location Code</th>
                  <th className="text-center">HTS Code</th>
                  <th>Description</th>
                  <th className="text-center">Qty</th>
                  <th className="text-center">Unit Cost</th>
                  <th className="text-center">Total</th>
                </tr>
              </thead>
              <tbody>
                {purchaseOrder.line_items.map((item: any, i: number) => (
                  <tr key={i}>
                    <td className="text-center">{item.line_type === "gl_account" ? "G/L Account" : "Item"}</td>
                    <td className="text-center">
                      {(item.gl_account_display ? `${item.gl_account_display.number} - ${item.gl_account_display.display_name}` : `${item.item_display.number}`)}
                    </td>
                    <td className="text-center">
                      {(item.item_display ? item.assembly_item_display?.number || "—" : "—")}
                    </td>
                    <td className="text-center">
                      {item.location_code_display?.code || "—"}
                    </td>
                    <td className="text-center">{item.hts_code || "—"}</td>
                    <td>{item.description || "—"}</td>
                    <td className="text-center">{parseInt(item.quantity) || 0}</td>
                    <td className="text-end">
                      $
                      {(
                        Number(item.direct_unit_cost || 0)
                      ).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="text-end">
                      $
                      {(
                        Number(item.quantity || 0) * Number(item.direct_unit_cost || 0)
                      ).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (

            <div className="row justify-content-center py-4">
              <div className="col-12 text-center">
                <p className="text-muted fw-semibold mb-0">No line items found</p>
                {/* TODO - Add a button that adds a new puchase order. It should say Add New Purchase Order. Connect it and make sure it works */}
              </div>
            </div>
          )}
        </div>
      </div>
    </Card.Body>
  );
}
