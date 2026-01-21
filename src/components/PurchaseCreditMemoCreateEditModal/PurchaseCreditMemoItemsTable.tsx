// purchase-order-bootstrap-ui/src/components/PurchaseCreditMemoCreateEditModal/PurchaseCreditMemoItemsTable.tsx
import { getLineError } from '@/components/PuchaseOrderCreateEditModal/validatePurchaseOrderForm';
import { Button, Form, InputGroup } from "react-bootstrap";
import { BsTrash } from "react-icons/bs";


export function PurchaseCreditMemoItemsTable({ purchaseCreditMemoId, vendorId, header, lineItems, handleSetLineItems, openSearchModal, validationErrors, fetchAvailableVendorLotLinePageFn, fetchAvailablePurchaseOrderLinePageFn, fetchItems, fetchAssemblyBomItems, fetchAccounts, fetchLocations }) {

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
            <th className="text-center align-middle">Link Ref</th>
            <th className="text-center align-middle">No.</th>
            <th className="text-center align-middle">Assembly No.</th>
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

              {/* DELETE */}
              <td className="text-center align-middle">
                <button
                  type="button"
                  className="btn btn-link p-0 text-dark"
                  data-action="delete"
                  onClick={() =>
                    handleSetLineItems(item._uuid, "delete", true) // ⬅ marks line for deletion
                  }
                >
                  <BsTrash size={16} />
                </button>
              </td>



              {/* TYPE */}
              <td>
                <Form.Select
                  value={item.type || ""}
                  onChange={(e) => {
                    handleSetLineItems(item._uuid, "type", e.target.value);
                    handleSetLineItems(item._uuid, "id", "");
                    handleSetLineItems(item._uuid, "purchase_order_line", "");
                    handleSetLineItems(item._uuid, "purchase_order_line_label", "");
                    handleSetLineItems(item._uuid, "item", "");
                    handleSetLineItems(item._uuid, "item_label", "");
                    handleSetLineItems(item._uuid, "assembly_item_label", "");
                    handleSetLineItems(item._uuid, "assembly_item_disabled", true);
                    handleSetLineItems(item._uuid, "gl_account", "");
                    handleSetLineItems(item._uuid, "gl_account_label", "");
                    handleSetLineItems(item._uuid, "assembly_item_label", "");
                    handleSetLineItems(item._uuid, "location_code", "");
                    handleSetLineItems(item._uuid, "location_code_label", "");
                    handleSetLineItems(item._uuid, "description", "");
                    handleSetLineItems(item._uuid, "quantity", 0);
                    handleSetLineItems(item._uuid, "unit_cost", 0.00);
                    handleSetLineItems(item._uuid, "location_code_disabled", true);
                    handleSetLineItems(item._uuid, "assembly_item_disabled", true);
                    handleSetLineItems(item._uuid, "unit_cost_disabled", false);
                    handleSetLineItems(item._uuid, "item_disabled", e.target.value !== "item");

                    if (e.target.value == 'item') {
                      handleSetLineItems(item._uuid, "location_code_disabled", false);
                      handleSetLineItems(item._uuid, "assembly_item_disabled", false);
                    }
                    else if (e.target.value == 'purchase_order_line') {
                      handleSetLineItems(item._uuid, "item_disabled", true);
                    }
                    // handleSetLineItems(item._uuid, "location_code_disabled", true);
                    // handleSetLineItems(item._uuid, "location_code_disabled", false);
                    // handleSetLineItems(item._uuid, "location_code_disabled", true);
                    // handleSetLineItems(item._uuid, "assembly_item_disabled", false);
                    // handleSetLineItems(item._uuid, "assembly_item_disabled", true);
                  }}
                >
                  <option value="purchase_order_lot_line">Purchase Order Lot Line</option>
                  <option value="purchase_order_line">Purchase Order Line</option>
                  <option value="gl_account">G/L Account</option>
                  <option value="item">Item</option>
                </Form.Select>
              </td>



              {/* PURCHASE_ORDER_LOT_LINE */}
              <td>
                <Button
                  variant={`outline-primary ${getLineError(validationErrors, item._uuid, "purchase_order_lot_line_label") ? "border-danger" : ""}`}
                  className="w-100 text-center"
                  onClick={() => {
                    const isLot = item.type === "purchase_order_lot_line";
                    const fetchPage = isLot ? fetchAvailableVendorLotLinePageFn : fetchAvailablePurchaseOrderLinePageFn;
                    openSearchModal({
                      show: true,
                      title: isLot ? "Select Purchase Order Lot Line" : "Select Purchase Order Line",
                      fetchPage,
                      extraParams: {
                        vendorId: vendorId || header?.vendor,
                        excludeId: purchaseCreditMemoId,
                        selectedLineIds: lineItems.map((li) => isLot ? li.purchase_order_lot_line : li.purchase_order_line),
                      },
                      onSelect: (opt) => {
                        if (isLot) {
                          handleSetLineItems(item._uuid, "purchase_order_lot_line", opt.value);
                          handleSetLineItems(item._uuid, "purchase_order_lot_line_label", opt.purchase_order_lot_line_label || opt.label || "PO Lot Line");
                        } else {
                          handleSetLineItems(item._uuid, "purchase_order_line", opt.value);
                          const qty = opt.quantity || opt.remaining_quantity || 0;
                          const amt = (opt.unit_cost || opt.direct_unit_cost || 0) * qty;
                          const label = `${opt.po_number || ""} - ${opt.item_sku || ""} => ${qty.toLocaleString()} - $${amt.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
                          handleSetLineItems(item._uuid, "purchase_order_line_label", label.trim() || "PO Line");
                        }

                        handleSetLineItems(item._uuid, "item", opt.item);
                        handleSetLineItems(item._uuid, "item_label", opt.item_label || opt.number || opt.item_sku || "");
                        handleSetLineItems(item._uuid, "assembly_item", opt.assembly_item);
                        handleSetLineItems(item._uuid, "assembly_item_label", opt.assembly_item_label);
                        handleSetLineItems(item._uuid, "gl_account", opt.gl_account || null);
                        handleSetLineItems(item._uuid, "gl_account_label", opt.gl_account_label || "");

                        handleSetLineItems(item._uuid, "description", opt.description);
                        handleSetLineItems(item._uuid, "quantity", opt.remaining_quantity || opt.quantity || 0);
                        handleSetLineItems(item._uuid, "unit_cost", opt.direct_unit_cost || opt.unit_cost || 0);
                        handleSetLineItems(item._uuid, "item_disabled", true);
                        handleSetLineItems(item._uuid, "assembly_item_disabled", true);
                      },
                    })
                  }}
                  disabled={!item.type || !["purchase_order_lot_line", "purchase_order_line"].includes(item.type)}
                >
                  {item.type === "purchase_order_lot_line"
                    ? item.purchase_order_lot_line_label || "Select PO Lot Line"
                    : item.purchase_order_line_label || "Select PO Line"}
                </Button>
                {getLineError(validationErrors, item._uuid, "purchase_order_lot_line_label") && (
                  <div className="text-danger small mt-1">
                    {getLineError(validationErrors, item._uuid, "purchase_order_lot_line_label")}
                  </div>
                )}
              </td>




              <td>
                {item.type === "gl_account" || item.type === "purchase_order_line" ? (
                  <>

                    {/* GL_ACCOUNT */}
                    <Button
                      variant={`outline-primary ${getLineError(validationErrors, item._uuid, "gl_account") ? "border-danger" : ""}`}
                      className="w-100 text-center"
                      onClick={() =>
                        openSearchModal({
                          show: true,
                          title: "Select Item",
                          fetchPage: fetchAccounts,
                          onSelect: (opt) => {
                            handleSetLineItems(item._uuid, "gl_account", opt.value);
                            handleSetLineItems(item._uuid, "gl_account_label", opt.label);
                            handleSetLineItems(item._uuid, "description", "");
                          },
                        })
                      }
                    >
                      {item.gl_account_label || "Select G/L Account"}
                    </Button>


                    {getLineError(validationErrors, item._uuid, "gl_account") && (
                      <div className="text-danger small mt-1">
                        {getLineError(validationErrors, item._uuid, "gl_account")}
                      </div>
                    )}
                  </>
                ) : (
                  <>

                    {/* ITEM */}
                    <Button
                      variant={`outline-primary ${getLineError(validationErrors, item._uuid, "item") ? "border-danger" : ""}`}
                      className="w-100 text-center"
                      onClick={() =>
                        openSearchModal({
                          show: true,
                          title: "Select Item",
                          fetchPage: fetchItems,
                          onSelect: (opt) => {
                            handleSetLineItems(item._uuid, "item", opt.value);
                            handleSetLineItems(item._uuid, "item_label", opt.number);
                            handleSetLineItems(item._uuid, "item_description", opt.display_name);
                            handleSetLineItems(item._uuid, "assembly_item_disabled", opt.assembly_bom ? true : false);
                            handleSetLineItems(item._uuid, "description", opt.display_name);
                          },
                        })
                      }
                      disabled={item.item_disabled}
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



              {/* ASSEMBLY_ITEM */}
              <td>
                <Button
                  variant="outline-primary"
                  className="w-100 text-center"
                      onClick={() =>
                        openSearchModal({
                          show: true,
                          title: "Select Assembly Item",
                          fetchPage: fetchAssemblyBomItems,
                      onSelect: (opt) => {
                        handleSetLineItems(item._uuid, "assembly_item", opt.value);
                        handleSetLineItems(item._uuid, "assembly_item_label", opt.number);
                        handleSetLineItems(item._uuid, "assembly_item_description", opt.display_name);

                        if (item.item_description !== "") {
                          handleSetLineItems(item._uuid, "description", `${item.item_description} (Component for ${opt.display_name} BOM)`);
                        }
                          },
                        })
                      }
                  disabled={item.assembly_item_disabled || !!item.purchase_order_lot_line}
                >
                  {item.assembly_item_label || "Select Assembly Item"}
                </Button>

              </td>



              {/* HTS_CODE */}
              <td>
                <Form.Control
                  value={item.hts_code || ""}
                  onChange={(e) => handleSetLineItems(item._uuid, "hts_code", e.target.value)}
                />
              </td>



              {/* DESCRIPTION */}
              <td>
                <Form.Control
                  value={item.description || ""}
                  onChange={(e) => handleSetLineItems(item._uuid, "description", e.target.value)}
                />
              </td>



              {/* QUANTITY */}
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



              {/* UNIT_COST */}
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



              {/* QUANTITY x UNIT_COST */}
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
