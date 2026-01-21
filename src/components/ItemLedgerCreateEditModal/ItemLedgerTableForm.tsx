// purchase-order-bootstrap-ui/src/components/ItemLedgerCreateEditModal/ItemLedgerTableForm.tsx
import React from "react";
import { Table, Button, Form, InputGroup } from "react-bootstrap";
import { BsTrash } from "react-icons/bs";
import { getLineError } from "@/components/PuchaseOrderCreateEditModal/validatePurchaseOrderForm";
import type { SearchSelectModalFetchPageFn } from "@/types/SearchSelectModalFetchPageFn";
import {
  ItemLedgerLineFormValues,
  ItemLedgerValidationErrors,
} from "./validateItemLedgerCreateEditModal";
import { ItemLedgerOpenSearchModalConfig } from "./useItemLedgerCreateEditModal";

type ItemLedgerTableFormProps = {
  lineItems: ItemLedgerLineFormValues[];
  handleSetLineItems: (uuid: string, field: string, value: any) => void;
  removeLine: (uuid: string) => void;
  validationErrors: ItemLedgerValidationErrors;
  openSearchModal: (config: ItemLedgerOpenSearchModalConfig) => void;
  fetchItems: SearchSelectModalFetchPageFn;
  fetchAssemblyBomItems: SearchSelectModalFetchPageFn;
  fetchLocationCodes: SearchSelectModalFetchPageFn;
  fetchAvailableLotLines: SearchSelectModalFetchPageFn;
  vendorId?: number | null;
  disableEntryControls: boolean;
  inventoryEntryId?: number | null;
  entryType?: string | null;
};

export function ItemLedgerTableForm({
  lineItems,
  handleSetLineItems,
  removeLine,
  validationErrors,
  openSearchModal,
  fetchItems,
  fetchAssemblyBomItems,
  fetchLocationCodes,
  fetchAvailableLotLines,
  vendorId,
  disableEntryControls,
  inventoryEntryId,
  entryType,
}: ItemLedgerTableFormProps) {
  const selectedLotLineIds = lineItems
    .filter((line) => Boolean(line.purchase_order_lot_line_id))
    .map((line) => line.purchase_order_lot_line_id);

  const handleSelectLotLine = (line: ItemLedgerLineFormValues) => {
    if (disableEntryControls || !vendorId) return;

    const uuid = line._uuid || "";
      openSearchModal({
        title: "Select Purchase Order Lot Line",
        fetchPage: fetchAvailableLotLines,
        extraParams: {
          vendorId,
          selectedLineIds: line.purchase_order_lot_line_id
            ? selectedLotLineIds.filter((id) => id !== line.purchase_order_lot_line_id)
            : selectedLotLineIds,
          inventoryEntryId,
          entryType,
        },
      onSelect: (opt) => {
        const locId = opt.location_code_id ?? opt.location_code ?? null;
        const resolvedItemId =
          opt.item ??
          opt.item_id ??
          opt.po_line_item?.item?.id ??
          opt.lot_info?.item?.id ??
          null;
        handleSetLineItems(uuid, "purchase_order_lot_line_id", opt.value);
        handleSetLineItems(uuid, "purchase_order_lot_line_label", opt.purchase_order_lot_line_label || opt.label || "PO Lot Line");
        handleSetLineItems(uuid, "item", resolvedItemId);
        handleSetLineItems(uuid, "item_label", opt.item_label || opt.number || "");
        handleSetLineItems(uuid, "location_code", locId);
        handleSetLineItems(
          uuid,
          "location_code_label",
          opt.location_code ?? opt.code ?? opt.location_code_label ?? "",
        );
        handleSetLineItems(uuid, "quantity", Number(opt.remaining_quantity || 0));
        handleSetLineItems(uuid, "direct_unit_cost", Number(opt.direct_unit_cost || 0));
      },
    });
  };

  return (
    <div
      style={{
        maxHeight: "60vh",
        overflowY: "auto",
        overflowX: "auto",
        border: "1px solid #dee2e6",
      }}
    >
      <Table className="table-sm align-middle mb-0">
        <thead className="table-light sticky-header">
          <tr>
            <th className="text-center">Remove</th>
            <th className="text-center">Link Ref</th>
            <th className="text-center">Item</th>
            <th className="text-center">Assembly</th>
            <th className="text-center">Location</th>
            <th className="text-center">Qty</th>
            <th className="text-center">Unit Cost</th>
            <th className="text-center">Total</th>
          </tr>
        </thead>
        <tbody>
          {lineItems.map((line, index) => {
            const total = Number(line.quantity || 0) * Number(line.direct_unit_cost || 0);
            const disableLinkedItemAssembly = Boolean(line.purchase_order_lot_line_id);
            return (
              <tr key={line._uuid || index}>
                <td className="text-center">
                  <Button
                    variant="link"
                    className="p-0 text-dark"
                    onClick={() => removeLine(line._uuid || `line-${index}`)}
                    disabled={disableEntryControls}
                  >
                    <BsTrash size={16} />
                  </Button>
                </td>
                <td>
                  <Button
                    variant={`outline-primary w-100 ${disableEntryControls || !vendorId ? "disabled" : ""}`}
                    onClick={() => handleSelectLotLine(line)}
                    disabled={disableEntryControls || !vendorId}
                  >
                    {line.purchase_order_lot_line_label || "Select PO Lot Line"}
                  </Button>
                </td>
                <td>
                  <Button
                    variant={`outline-primary w-100 ${getLineError(validationErrors, line._uuid || `line-${index}`, "item") ? "border-danger" : ""}`}
                    onClick={() =>
                      openSearchModal({
                        title: "Select Item",
                        fetchPage: fetchItems,
                        onSelect: (opt) => {
                          handleSetLineItems(line._uuid || `line-${index}`, "item", opt.value);
                          handleSetLineItems(
                            line._uuid || `line-${index}`,
                            "item_label",
                            opt.label || opt.number || "",
                          );
                        },
                      })
                    }
                    disabled={disableEntryControls || disableLinkedItemAssembly}
                  >
                    {line.item_label || "Select Item"}
                  </Button>
                  {getLineError(validationErrors, line._uuid || `line-${index}`, "item") && (
                    <div className="text-danger small mt-1">
                      {getLineError(validationErrors, line._uuid || `line-${index}`, "item")}
                    </div>
                  )}
                </td>
                <td>
                  <Button
                    variant="outline-primary"
                    className="w-100"
                    onClick={() =>
                      openSearchModal({
                        title: "Select Assembly Item",
                        fetchPage: fetchAssemblyBomItems,
                        onSelect: (opt) => {
                          handleSetLineItems(line._uuid || `line-${index}`, "assembly_item", opt.value);
                          handleSetLineItems(line._uuid || `line-${index}`, "assembly_item_label", opt.label || opt.number || "");
                        },
                      })
                    }
                    disabled={disableEntryControls || disableLinkedItemAssembly}
                  >
                    {line.assembly_item_label || "Select Assembly"}
                  </Button>
                </td>
                <td>
                  <Button
                    variant={`outline-primary w-100 ${getLineError(validationErrors, line._uuid || `line-${index}`, "location_code") ? "border-danger" : ""}`}
                    onClick={() =>
                      openSearchModal({
                        title: "Select Location",
                        fetchPage: fetchLocationCodes,
                        onSelect: (opt) => {
                          handleSetLineItems(line._uuid || `line-${index}`, "location_code", opt.value);
                          handleSetLineItems(
                            line._uuid || `line-${index}`,
                            "location_code_label",
                            opt.code ?? opt.location_code ?? opt.label ?? "",
                          );
                        },
                      })
                    }
                    disabled={disableEntryControls}
                  >
                    {line.location_code_label || "Select Location"}
                  </Button>
                  {getLineError(validationErrors, line._uuid || `line-${index}`, "location_code") && (
                    <div className="text-danger small mt-1">
                      {getLineError(validationErrors, line._uuid || `line-${index}`, "location_code")}
                    </div>
                  )}
                </td>
                <td>
                  <Form.Control
                    type="number"
                    className="text-center"
                    value={line.quantity ?? ""}
                    onChange={(e) => handleSetLineItems(line._uuid || `line-${index}`, "quantity", e.target.value)}
                    disabled={disableEntryControls}
                  />
                  {getLineError(validationErrors, line._uuid || `line-${index}`, "quantity") && (
                    <div className="text-danger text-center small mt-1">
                      {getLineError(validationErrors, line._uuid || `line-${index}`, "quantity")}
                    </div>
                  )}
                </td>
                <td>
                  <InputGroup>
                    <InputGroup.Text>$</InputGroup.Text>
                    <Form.Control
                      type="number"
                      className="text-end"
                      value={line.direct_unit_cost ?? ""}
                    onChange={(e) => handleSetLineItems(line._uuid || `line-${index}`, "direct_unit_cost", e.target.value)}
                    disabled={disableEntryControls}
                  />
                  </InputGroup>
                  {getLineError(validationErrors, line._uuid || `line-${index}`, "direct_unit_cost") && (
                    <div className="text-danger text-center small mt-1">
                      {getLineError(validationErrors, line._uuid || `line-${index}`, "direct_unit_cost")}
                    </div>
                  )}
                </td>
                <td className="text-end">
                  <InputGroup>
                    <InputGroup.Text>$</InputGroup.Text>
                    <Form.Control
                      type="text"
                      className="text-end"
                      value={total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      disabled
                    />
                  </InputGroup>
                </td>
              </tr>
            );
          })}
        </tbody>
      </Table>
    </div>
  );
}
