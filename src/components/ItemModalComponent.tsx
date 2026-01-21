"use client";

import React, { useEffect, useMemo, useState, useCallback } from "react";
import {
  Modal,
  Row,
  Col,
  Button,
  Form,
  Spinner,
  InputGroup,
} from "react-bootstrap";
import DataTable, { TableColumn } from "react-data-table-component";
import { useSession } from "next-auth/react";
import { apiFetch } from "@/lib/api";

type Item = {
  id?: number;
  number: string;
  display_name: string;
  display_name_2?: string | null;
  type: "inventory" | "service" | "non-inventory";
  item_category_code?: string | null;
  blocked: boolean;
  gtin?: string | null;
  inventory?: number;
  unit_price?: number;
  unit_cost?: number;
  price_includes_tax?: boolean;
  tax_group_code?: string | null;
  base_unit_of_measure_code?: string | null;
  general_product_posting_group_code?: string | null;
  inventory_posting_group_code?: string | null;
};

type ItemForm = {
  number: string;
  display_name: string;
  display_name_2: string;
  type: string;
  item_category_code: string;
  blocked: boolean;
  gtin: string;
  inventory: string;
  unit_price: string;
  unit_cost: string;
  price_includes_tax: boolean;
  tax_group_code: string;
  base_unit_of_measure_code: string;
  general_product_posting_group_code: string;
  inventory_posting_group_code: string;
};

type Errors = Partial<Record<keyof ItemForm, string>>;

interface Props {
  show: boolean;
  onHide: () => void;
}

const INITIAL_FORM: ItemForm = {
  number: "",
  display_name: "",
  display_name_2: "",
  type: "inventory",
  item_category_code: "",
  blocked: false,
  gtin: "",
  inventory: "0",
  unit_price: "0",
  unit_cost: "0",
  price_includes_tax: false,
  tax_group_code: "",
  base_unit_of_measure_code: "",
  general_product_posting_group_code: "",
  inventory_posting_group_code: "",
};

export default function ItemModalComponent({ show, onHide }: Props) {
  const { data: session } = useSession();

  const [rows, setRows] = useState<Item[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalRows, setTotalRows] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState("number");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ItemForm>(INITIAL_FORM);
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);

  // 🔹 Fetch items
  const fetchItems = useCallback(
    async (manualSearch?: string) => {
      if (!session?.accessToken) return;
      setLoading(true);
      try {
        const params = new URLSearchParams({
          page: String(page),
          page_size: String(pageSize),
          search: manualSearch ?? "",
          ordering: `${sortDirection === "desc" ? "-" : ""}${sortField}`,
        });

        const data = await apiFetch(`/items/?${params}`, session.accessToken);
        setRows(data.results ?? data);
        setTotalRows(data.count ?? (Array.isArray(data) ? data.length : 0));
      } catch (e) {
        console.error("Failed to load items", e);
      } finally {
        setLoading(false);
      }
    },
    [session?.accessToken, page, pageSize, sortField, sortDirection]
  );

  useEffect(() => {
    if (!show) return;
    fetchItems();
  }, [show, page, pageSize, sortField, sortDirection, fetchItems]);

  const handleSearchClick = () => {
    setPage(1);
    fetchItems(search.trim());
  };

  const resetForm = useCallback(() => {
    setForm(INITIAL_FORM);
    setErrors({});
    setEditingId(null);
    setSaving(false);
  }, []);

  const openCreate = () => {
    resetForm();
    setFormOpen(true);
  };

  const openEdit = (item: Item) => {
    setEditingId(item.id ?? null);
    setForm({
      number: item.number ?? "",
      display_name: item.display_name ?? "",
      display_name_2: item.display_name_2 ?? "",
      type: item.type ?? "inventory",
      item_category_code: item.item_category_code ?? "",
      blocked: item.blocked ?? false,
      gtin: item.gtin ?? "",
      inventory: item.inventory?.toString() ?? "0",
      unit_price: item.unit_price?.toString() ?? "0",
      unit_cost: item.unit_cost?.toString() ?? "0",
      price_includes_tax: !!item.price_includes_tax,
      tax_group_code: item.tax_group_code ?? "",
      base_unit_of_measure_code: item.base_unit_of_measure_code ?? "",
      general_product_posting_group_code: item.general_product_posting_group_code ?? "",
      inventory_posting_group_code: item.inventory_posting_group_code ?? "",
    });
    setErrors({});
    setFormOpen(true);
  };

  const closeForm = () => {
    resetForm();
    setFormOpen(false);
  };

  const validate = (draft: ItemForm = form): Errors => {
    const e: Errors = {};
    if (!draft.number.trim()) e.number = "Item number is required.";
    if (!draft.display_name.trim()) e.display_name = "Display name is required.";
    if (Number(draft.unit_price) < 0) e.unit_price = "Unit price cannot be negative.";
    if (Number(draft.unit_cost) < 0) e.unit_cost = "Unit cost cannot be negative.";
    return e;
  };

  const onField = <K extends keyof ItemForm>(key: K, value: ItemForm[K]) => {
    const next = { ...form, [key]: value };
    setForm(next);
    setErrors(validate(next));
  };

  const canSubmit = useMemo(() => Object.keys(validate(form)).length === 0, [form]);

  const submit = async () => {
    if (!session?.accessToken) return;
    const currentErrors = validate(form);
    setErrors(currentErrors);
    if (Object.keys(currentErrors).length > 0) return;

    setSaving(true);
    try {
      const payload = {
        number: form.number.trim(),
        display_name: form.display_name.trim(),
        display_name_2: form.display_name_2 || null,
        type: form.type,
        item_category_code: form.item_category_code || null,
        blocked: form.blocked,
        gtin: form.gtin || null,
        inventory: Number(form.inventory || 0),
        unit_price: Number(form.unit_price || 0),
        unit_cost: Number(form.unit_cost || 0),
        price_includes_tax: form.price_includes_tax,
        tax_group_code: form.tax_group_code || null,
        base_unit_of_measure_code: form.base_unit_of_measure_code || null,
        general_product_posting_group_code: form.general_product_posting_group_code || null,
        inventory_posting_group_code: form.inventory_posting_group_code || null,
      };

      if (editingId) {
        await apiFetch(`/items/${editingId}/`, session.accessToken, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch(`/items/`, session.accessToken, {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      await fetchItems();
      closeForm();
    } catch (e: any) {
      console.error("Save failed", e);
      let parsed = null;
      if (e?.message && typeof e.message === "string") {
        const jsonMatch = e.message.match(/{.*}/s);
        if (jsonMatch) {
          try {
            parsed = JSON.parse(jsonMatch[0]);
          } catch {
            parsed = null;
          }
        }
      }
      if (parsed && typeof parsed === "object") {
        setErrors(
          Object.fromEntries(
            Object.entries(parsed).map(([k, v]) => [
              k,
              Array.isArray(v) ? v.join(", ") : String(v),
            ])
          )
        );
      } else {
        alert("Unexpected error while saving.");
      }
    } finally {
      setSaving(false);
    }
  };

  const columns: TableColumn<Item>[] = useMemo(
    () => [
      { name: "Number", selector: (r) => r.number, sortable: true },
      { name: "Name", selector: (r) => r.display_name, sortable: true },
      { name: "Type", selector: (r) => r.type, sortable: true },
      { name: "Category", selector: (r) => r.item_category_code ?? "-", sortable: true },
      {
        name: "Inventory",
        selector: (r) => r.inventory ?? 0.0,
        sortable: true,
        style: { justifyContent: "flex-end" },
      },
      {
        name: "Unit Price",
        selector: (r) => `$${r.unit_price ?? "0.00"}`,
        sortable: true,
        style: { justifyContent: "flex-end" },
      },
      {
        name: "Unit Cost",
        selector: (r) => `$${r.unit_cost ?? "0.00"}`,
        sortable: true,
        style: { justifyContent: "flex-end" },
      },
      {
        name: "Blocked",
        selector: (r) => (r.blocked ? "🚫" : "✅"),
        // center: true,
        sortable: true,
      },
    ],
    []
  );

  const handleSort = (col: any, dir: "asc" | "desc") => {
    const name = (col?.name || "").toLowerCase();
    const fieldMap: Record<string, string> = {
      number: "number",
      name: "display_name",
      type: "type",
      category: "item_category_code",
      inventory: "inventory",
      "unit price": "unit_price",
      "unit cost": "unit_cost",
      blocked: "blocked",
    };
    setSortField(fieldMap[name] ?? "number");
    setSortDirection(dir);
  };

  return (
    <Modal show={show} onHide={onHide} size="xl" centered>
      <Modal.Header closeButton>
        <Modal.Title>Items</Modal.Title>
      </Modal.Header>

      <Modal.Body className="my-0 py-2 d-flex flex-column" style={{ minHeight: 500 }}>
        {formOpen ? (
          <div className="flex-grow-1 d-flex flex-column">
            <h6 className="fw-semibold mb-3 border-bottom pb-2">
              {editingId ? "Edit Item" : "Add New Item"}
            </h6>

            <Form noValidate className="flex-grow-1 d-flex flex-column">
              <Row className="mb-3">
                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Item Number *</Form.Label>
                    <Form.Control
                      type="text"
                      value={form.number}
                      onChange={(e) => onField("number", e.target.value)}
                      isInvalid={!!errors.number}
                      placeholder="e.g. AD100"
                      disabled={!!editingId}
                    />
                    <Form.Control.Feedback type="invalid">
                      {errors.number}
                    </Form.Control.Feedback>
                  </Form.Group>
                </Col>

                <Col md={8}>
                  <Form.Group>
                    <Form.Label>Display Name *</Form.Label>
                    <Form.Control
                      type="text"
                      value={form.display_name}
                      onChange={(e) => onField("display_name", e.target.value)}
                      isInvalid={!!errors.display_name}
                      placeholder="e.g. AirDoctor 1000 Filter"
                    />
                    <Form.Control.Feedback type="invalid">
                      {errors.display_name}
                    </Form.Control.Feedback>
                  </Form.Group>
                </Col>
              </Row>

              <Row className="mb-3">
                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Type</Form.Label>
                    <Form.Select
                      value={form.type}
                      onChange={(e) => onField("type", e.target.value)}
                    >
                      <option value="inventory">Inventory</option>
                      <option value="service">Service</option>
                      <option value="non-inventory">Non-Inventory</option>
                    </Form.Select>
                  </Form.Group>
                </Col>

                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Category</Form.Label>
                    <Form.Control
                      type="text"
                      value={form.item_category_code}
                      onChange={(e) => onField("item_category_code", e.target.value)}
                      placeholder="e.g. FILTERS"
                    />
                  </Form.Group>
                </Col>

                <Col md={4}>
                  <Form.Group>
                    <Form.Label>GTIN</Form.Label>
                    <Form.Control
                      type="text"
                      value={form.gtin}
                      onChange={(e) => onField("gtin", e.target.value)}
                      placeholder="e.g. 1234567890123"
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Row className="mb-3">
                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Unit Price</Form.Label>
                    <Form.Control
                      type="number"
                      step="0.01"
                      min="0"
                      value={form.unit_price}
                      onChange={(e) => onField("unit_price", e.target.value)}
                      isInvalid={!!errors.unit_price}
                    />
                    <Form.Control.Feedback type="invalid">
                      {errors.unit_price}
                    </Form.Control.Feedback>
                  </Form.Group>
                </Col>

                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Unit Cost</Form.Label>
                    <Form.Control
                      type="number"
                      step="0.01"
                      min="0"
                      value={form.unit_cost}
                      onChange={(e) => onField("unit_cost", e.target.value)}
                      isInvalid={!!errors.unit_cost}
                    />
                    <Form.Control.Feedback type="invalid">
                      {errors.unit_cost}
                    </Form.Control.Feedback>
                  </Form.Group>
                </Col>

                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Inventory</Form.Label>
                    <Form.Control
                      type="number"
                      step="0.01"
                      min="0"
                      value={form.inventory}
                      onChange={(e) => onField("inventory", e.target.value)}
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <Form.Check
                    type="checkbox"
                    id="priceIncludesTax"
                    label="Price Includes Tax"
                    checked={form.price_includes_tax}
                    onChange={(e) =>
                      onField("price_includes_tax", e.target.checked)
                    }
                  />
                  <Form.Check
                    type="checkbox"
                    id="blocked"
                    label="Blocked"
                    checked={form.blocked}
                    onChange={(e) => onField("blocked", e.target.checked)}
                  />
                </Col>
              </Row>
            </Form>
          </div>
        ) : (
          <>
            <Row className="align-items-center mb-3 pb-2 border-bottom">
              <Col md={6}>
                <InputGroup size="sm" style={{ maxWidth: 280 }}>
                  <Form.Control
                    type="text"
                    placeholder="Search items..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSearchClick()}
                    disabled={loading}
                  />
                  <Button
                    variant="primary"
                    onClick={handleSearchClick}
                    disabled={loading}
                    className="d-flex align-items-center gap-1"
                  >
                    <i className="bi bi-search"></i>
                    <span>Search</span>
                  </Button>
                </InputGroup>
              </Col>
              <Col md={6} className="text-end">
                <Button variant="outline-primary" size="sm" onClick={openCreate}>
                  + Add New
                </Button>
              </Col>
            </Row>

            <DataTable
              columns={columns}
              data={rows}
              progressPending={loading}
              pagination
              paginationServer
              paginationPerPage={pageSize}
              paginationTotalRows={totalRows}
              onChangePage={(p) => setPage(p)}
              onChangeRowsPerPage={(newSize) => {
                setPageSize(newSize);
                setPage(1);
              }}
              onSort={handleSort}
              sortServer
              highlightOnHover
              striped
              dense
              persistTableHead
              onRowClicked={(row) => openEdit(row)}
            />
          </>
        )}
      </Modal.Body>

      {formOpen && (
        <Modal.Footer className="d-flex justify-content-end gap-2">
          <Button variant="secondary" size="sm" onClick={closeForm} disabled={saving}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={submit}
            disabled={!canSubmit || saving}
          >
            {saving ? <Spinner animation="border" size="sm" /> : editingId ? "Update" : "Save"}
          </Button>
        </Modal.Footer>
      )}
    </Modal>
  );
}
