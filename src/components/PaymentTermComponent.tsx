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

type PaymentTerm = {
  id?: number;
  code: string;
  display_name: string;
  due_date_calculation?: string | null;
  discount_date_calculation?: string | null;
  discount_percent?: number;
  calculate_discount_on_credit_memos?: boolean;
};

type PaymentTermForm = {
  code: string;
  display_name: string;
  due_date_calculation: string;
  discount_date_calculation: string;
  discount_percent: string;
  calculate_discount_on_credit_memos: boolean;
};

type Errors = Partial<Record<keyof PaymentTermForm, string>>;

interface Props {
  show: boolean;
  onHide: () => void;
}

const INITIAL_FORM: PaymentTermForm = {
  code: "",
  display_name: "",
  due_date_calculation: "",
  discount_date_calculation: "",
  discount_percent: "",
  calculate_discount_on_credit_memos: false,
};

export default function PaymentTermModalComponent({ show, onHide }: Props) {
  const { data: session } = useSession();

  const [rows, setRows] = useState<PaymentTerm[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalRows, setTotalRows] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState("code");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<PaymentTermForm>(INITIAL_FORM);
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);

  // 🔹 Fetch payment terms
  const fetchPaymentTerms = useCallback(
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

        const data = await apiFetch(`/payment-terms/?${params}`, session.accessToken);
        setRows(data.results ?? data);
        setTotalRows(data.count ?? (Array.isArray(data) ? data.length : 0));
      } catch (e) {
        console.error("Failed to load payment terms", e);
      } finally {
        setLoading(false);
      }
    },
    [session?.accessToken, page, pageSize, sortField, sortDirection]
  );

  useEffect(() => {
    if (!show) return;
    fetchPaymentTerms();
  }, [show, page, pageSize, sortField, sortDirection, fetchPaymentTerms]);

  const handleSearchClick = () => {
    setPage(1);
    fetchPaymentTerms(search.trim());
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

  const openEdit = (term: PaymentTerm) => {
    setEditingId(term.id ?? null);
    setForm({
      code: term.code ?? "",
      display_name: term.display_name ?? "",
      due_date_calculation: term.due_date_calculation ?? "",
      discount_date_calculation: term.discount_date_calculation ?? "",
      discount_percent: term.discount_percent?.toString() ?? "",
      calculate_discount_on_credit_memos: !!term.calculate_discount_on_credit_memos,
    });
    setErrors({});
    setFormOpen(true);
  };

  const closeForm = () => {
    resetForm();
    setFormOpen(false);
  };

  const validate = (draft: PaymentTermForm = form): Errors => {
    const e: Errors = {};
    if (!draft.code.trim()) e.code = "Code is required.";
    if (!draft.display_name.trim()) e.display_name = "Display name is required.";
    if (
      draft.discount_percent &&
      (isNaN(Number(draft.discount_percent)) ||
        Number(draft.discount_percent) < 0 ||
        Number(draft.discount_percent) > 100)
    )
      e.discount_percent = "Discount % must be between 0 and 100.";
    return e;
  };

  const onField = <K extends keyof PaymentTermForm>(key: K, value: PaymentTermForm[K]) => {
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
        code: form.code.trim(),
        display_name: form.display_name.trim(),
        due_date_calculation: form.due_date_calculation || null,
        discount_date_calculation: form.discount_date_calculation || null,
        discount_percent: Number(form.discount_percent || 0),
        calculate_discount_on_credit_memos: form.calculate_discount_on_credit_memos,
      };

      if (editingId) {
        await apiFetch(`/payment-terms/${editingId}/`, session.accessToken, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch(`/payment-terms/`, session.accessToken, {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      await fetchPaymentTerms();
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

  const columns: TableColumn<PaymentTerm>[] = useMemo(
    () => [
      { name: "Code", selector: (r) => r.code, sortable: true },
      { name: "Display Name", selector: (r) => r.display_name, sortable: true },
      { name: "Due Date Calc", selector: (r) => r.due_date_calculation ?? "-", sortable: true },
      { name: "Discount Date Calc", selector: (r) => r.discount_date_calculation ?? "-", sortable: true },
      {
        name: "Discount %",
        selector: (r) => r.discount_percent?.toString() ?? "0",
        sortable: true,
        style: { justifyContent: "flex-end" },
      },
      {
        name: "Credit Memo Disc",
        selector: (r) => (r.calculate_discount_on_credit_memos ? "✅" : "❌"),
        // center: true,
        sortable: true,
      },
    ],
    []
  );

  const handleSort = (col: any, dir: "asc" | "desc") => {
    const name = (col?.name || "").toLowerCase();
    const fieldMap: Record<string, string> = {
      code: "code",
      "display name": "display_name",
      "due date calc": "due_date_calculation",
      "discount date calc": "discount_date_calculation",
      "discount %": "discount_percent",
      "credit memo disc": "calculate_discount_on_credit_memos",
    };
    setSortField(fieldMap[name] ?? "code");
    setSortDirection(dir);
  };

  useEffect(() => {
    if (!show) {
      setFormOpen(false);
      setEditingId(null);
      setErrors({});
      setSaving(false);
    }
  }, [show]);

  return (
    <Modal show={show} onHide={onHide} size="xl" centered>
      <Modal.Header closeButton>
        <Modal.Title>Payment Terms</Modal.Title>
      </Modal.Header>

      <Modal.Body className="my-0 py-2 d-flex flex-column" style={{ minHeight: 500 }}>
        {formOpen ? (
          <div className="flex-grow-1 d-flex flex-column">
            <h6 className="fw-semibold mb-3 border-bottom pb-2">
              {editingId ? "Edit Payment Term" : "Add New Payment Term"}
            </h6>

            <Form noValidate className="flex-grow-1 d-flex flex-column">
              <Row className="mb-3">
                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Code *</Form.Label>
                    <Form.Control
                      type="text"
                      value={form.code}
                      onChange={(e) => onField("code", e.target.value)}
                      isInvalid={!!errors.code}
                      placeholder="e.g. NET30"
                      disabled={!!editingId}
                    />
                    <Form.Control.Feedback type="invalid">
                      {errors.code}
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
                      placeholder="e.g. Net 30 Days"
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
                    <Form.Label>Due Date Calculation</Form.Label>
                    <Form.Control
                      type="text"
                      value={form.due_date_calculation}
                      onChange={(e) => onField("due_date_calculation", e.target.value)}
                      placeholder="e.g. 30D or CM+15D"
                    />
                  </Form.Group>
                </Col>

                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Discount Date Calculation</Form.Label>
                    <Form.Control
                      type="text"
                      value={form.discount_date_calculation}
                      onChange={(e) => onField("discount_date_calculation", e.target.value)}
                      placeholder="e.g. 10D"
                    />
                  </Form.Group>
                </Col>

                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Discount %</Form.Label>
                    <Form.Control
                      type="number"
                      step="0.01"
                      min="0"
                      max="100"
                      value={form.discount_percent}
                      onChange={(e) => onField("discount_percent", e.target.value)}
                      isInvalid={!!errors.discount_percent}
                    />
                    <Form.Control.Feedback type="invalid">
                      {errors.discount_percent}
                    </Form.Control.Feedback>
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={4}>
                  <Form.Check
                    type="checkbox"
                    id="creditMemoDisc"
                    label="Calculate Discount on Credit Memos"
                    checked={form.calculate_discount_on_credit_memos}
                    onChange={(e) =>
                      onField("calculate_discount_on_credit_memos", e.target.checked)
                    }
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
                    placeholder="Search payment terms..."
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
