// purchase-order-bootstrap-ui/src/components/PurchaseOrderLotCreateEditModal/PurchaseOrderLotLineItemsTable.tsx
import React from "react";
import { Form, Button, InputGroup } from "react-bootstrap";
import { BsTrash } from "react-icons/bs";
import { getLineError } from '@/components/PuchaseOrderCreateEditModal/validatePurchaseOrderForm'


export function PurchaseOrderLotLineItemsTable({ 
  purchaseOrderId, 
  purchaseOrderLotId, 
  lineItems, 
  openSearchModal, 
  handleSetLineItems, 
  setDeleteOnclick,
  setTypeOnChange, 
  setGLAccountOnSelect, 
  setPurchaseOrderLineOnSelect, 
  setItemOnSelect,
  setAssemblyItemOnSelect, 
  fetchItems, 
  fetchAvailablePurchaseOrderLineItems, 
  fetchAssemblyBomItems, 
  fetchAccounts, 
  fetchLocations,
  validationErrors,  }) {

  return (
    <div
      style={{
        maxHeight: "60vh",
        overflowY: "auto",
        overflowX: "auto",
        position: "relative",
        border: "1px solid #dee2e6", // optional, just to visually match bootstrap table border
      }}
    >

      <table className="table table-sm align-middle mb-0">
        <thead className="table-light sticky-header">
          <tr>
            <th className="text-center align-middle">Remove</th>
            <th className="text-center align-middle">Type</th>
            <th className="text-center align-middle">No.</th>
            <th className="text-center align-middle">Assembly No.</th>
            <th className="text-center align-middle">Location Code</th>
            <th className="text-center align-middle">HTS Code</th>
            <th>Description</th>
            <th className="text-center align-middle">Qty</th>
            <th className="text-center align-middle">Unit Cost</th>
            <th className="text-center align-middle">Total</th>
          </tr>
        </thead>
        <tbody>
          {lineItems.map((item) => (
            <tr key={item._uuid}>
              <td className="text-center align-middle">
                <button
                  type="button"
                  className="btn btn-link p-0 text-dark"
                  data-action="delete"
                  onClick={() =>setDeleteOnclick(item,true)}
                  disabled={item.delete_disabled}
                >
                  <BsTrash size={16} />
                </button>
              </td>
              <td>
                <Form.Select
                  value={item.type}
                  onChange={(e) => {setTypeOnChange(item, e.target.value)}}
                  disabled={item.type_disabled}
                >
                  <option value="po_line">Purchase Order Line</option>
                  <option value="gl_account">G/L Account</option>
                  <option value="item">Item</option>
                </Form.Select>
              </td>
              <td>
                {item.type === "gl_account" ? (
                  <>
                    <Button
                      variant={`outline-primary ${getLineError(validationErrors, item._uuid, "gl_account") ? "border-danger" : ""}`}
                      className="w-100 text-center"
                      onClick={() =>
                        openSearchModal({
                          show: true,
                          title: "Select Item",
                          fetchPage: fetchAccounts,
                          onSelect: (opt) => {
                            setGLAccountOnSelect(item, opt)
                          },
                        })
                      }
                      disabled={item.gl_account_disabled}
                    >
                      {item.gl_account_label || "Select G/L Account"}
                    </Button>


                    {getLineError(validationErrors, item._uuid, "gl_account") && (
                      <div className="text-danger small mt-1">
                        {getLineError(validationErrors, item._uuid, "gl_account")}
                      </div>
                    )}
                  </>
                ) : item.type === "po_line" ? (
                  <>
                    <Button
                      variant={`outline-primary ${getLineError(validationErrors, item._uuid, "item") ? "border-danger" : ""}`}
                      className="w-100 text-center"
                      onClick={() =>
                        openSearchModal({
                          show: true,
                          title: "Select Purchase Order Line",
                          fetchPage: fetchAvailablePurchaseOrderLineItems,
                          extraParams: {
                            purchaseOrderId: purchaseOrderId,
                            selectedLineIds: lineItems.map(li => li.purhcase_order_line),
                            purchaseOrderLotId: purchaseOrderLotId
                          },
                          onSelect: (opt) => {setPurchaseOrderLineOnSelect(item, opt) },
                        })
                      }
                      disabled={item.purhcase_order_line_disabled}
                    >
                      {item.purhcase_order_line_label || "Select Purchase Order Line"}
                    </Button>

                    {getLineError(validationErrors, item._uuid, "item") && (
                      <div className="text-danger small mt-1">
                        {getLineError(validationErrors, item._uuid, "item")}
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <Button
                      variant={`outline-primary ${getLineError(validationErrors, item._uuid, "item") ? "border-danger" : ""}`}
                      className="w-100 text-center"
                      onClick={() =>
                        openSearchModal({
                          show: true,
                          title: "Select Item",
                          fetchPage: fetchItems,
                          onSelect: (opt) => {setItemOnSelect(item,opt)},
                        })
                      }
                    >
                      {item.item_label || "Select Item"}
                    </Button>

                    {getLineError(validationErrors, item._uuid, "item") && (
                      <div className="text-danger small mt-1">
                        {getLineError(validationErrors, item._uuid, "item")}
                      </div>
                    )}
                  </>
                )}
              </td>
              <td>
                <Button
                  variant="outline-primary"
                  className="w-100 text-center"
                  onClick={() =>
                    openSearchModal({
                      show: true,
                      title: "Select Assembly Item",
                      fetchPage: fetchAssemblyBomItems,
                      onSelect: (opt) => {setAssemblyItemOnSelect(item, opt)},
                    })
                  }
                  disabled={item.assembly_item_disabled}
                >
                  {item.assembly_item_label || "Select Assembly Item"}
                </Button>

              </td>
              <td>
                <Button
                  variant={`outline-primary ${getLineError(validationErrors, item._uuid, "location_code") ? "border-danger" : ""}`}
                  className="w-100 text-center"
                  onClick={() =>
                    openSearchModal({
                      show: true,
                      title: "Select Location",
                      fetchPage: fetchLocations,
                      onSelect: (opt) => {

                        // console.log('opt.value', opt.value)
                        handleSetLineItems(item._uuid, "location_code", opt.value);
                        handleSetLineItems(item._uuid, "location_code_label", opt.code);
                      },
                    })
                  }
                  disabled={item.location_code_disabled}
                >
                  {item.location_code_label || "Select Location"}
                </Button>
                {getLineError(validationErrors, item._uuid, "location_code") && (
                  <div className="text-danger small mt-1">
                    {getLineError(validationErrors, item._uuid, "location_code")}
                  </div>
                )}
              </td>
              <td>
                <Form.Control
                  value={item.hts_code || ""}
                  onChange={(e) => handleSetLineItems(item._uuid, "hts_code", e.target.value)}
                />
              </td>
              <td>
                <Form.Control
                  value={item.description || ""}
                  onChange={(e) => handleSetLineItems(item._uuid, "description", e.target.value)}
                />
              </td>
              <td>
                <Form.Control
                  className="text-center"
                  type="number"
                  value={item.quantity || ""}
                  onChange={(e) => handleSetLineItems(item._uuid, "quantity", e.target.value)}
                />

                {getLineError(validationErrors, item._uuid, "quantity") && (
                  <div className="text-danger text-center small mt-1">
                    {getLineError(validationErrors, item._uuid, "quantity")}
                  </div>
                )}
              </td>
              <td>
                <InputGroup>
                  <InputGroup.Text>$</InputGroup.Text>

                  <Form.Control
                    className="text-end"
                    type="number"
                    value={item.unit_cost || ""}
                    onChange={(e) => handleSetLineItems(item._uuid, "unit_cost", e.target.value)}
                    disabled={item.unit_cost_disabled}
                  />
                </InputGroup>

                {getLineError(validationErrors, item._uuid, "unit_cost") && (
                  <div className="text-danger text-center small mt-1">
                    {getLineError(validationErrors, item._uuid, "unit_cost")}
                  </div>
                )}
              </td>
              <td className="text-end">
                <InputGroup>
                  <InputGroup.Text>$</InputGroup.Text>
                  <Form.Control
                    className="text-end"
                    type="text"
                    value={(Number(item.quantity || 0) * Number(item.unit_cost || 0)
                    ).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    disabled
                  />
                </InputGroup>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
