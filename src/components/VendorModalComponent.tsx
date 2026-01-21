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
  id: number;
  code: string;
  display_name: string;
};

type Vendor = {
  id?: number;
  number: string;
  display_name: string;
  address_line1?: string | null;
  address_line2?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  postal_code?: string | null;
  phone_number?: string | null;
  email?: string | null;
  website?: string | null;
  tax_registration_number?: string | null;
  currency_code?: string | null;
  irs_1099_code?: string | null;
  payment_terms?: PaymentTerm | null;
  tax_liable: boolean;
  blocked: string;
  balance: number;
};

type VendorForm = {
  number: string;
  display_name: string;
  address_line1: string;
  address_line2: string;
  city: string;
  state: string;
  country: string;
  postal_code: string;
  phone_number: string;
  email: string;
  website: string;
  tax_registration_number: string;
  currency_code: string;
  irs_1099_code: string;
  payment_terms: string;
  tax_liable: boolean;
  blocked: string;
  balance: string;
};

type Errors = Partial<Record<keyof VendorForm, string>>;

interface Props {
  show: boolean;
  onHide: () => void;
}

const INITIAL_FORM: VendorForm = {
  number: "",
  display_name: "",
  address_line1: "",
  address_line2: "",
  city: "",
  state: "",
  country: "",
  postal_code: "",
  phone_number: "",
  email: "",
  website: "",
  tax_registration_number: "",
  currency_code: "",
  irs_1099_code: "",
  payment_terms: "",
  tax_liable: true,
  blocked: "",
  balance: "0.00",
};

export default function VendorModalComponent({ show, onHide }: Props) {
  const { data: session } = useSession();

  const [rows, setRows] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalRows, setTotalRows] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState("display_name");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<VendorForm>(INITIAL_FORM);
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const [paymentTerms, setPaymentTerms] = useState<PaymentTerm[]>([]);

  // 🔹 Fetch Vendors
  const fetchVendors = useCallback(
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
        const data = await apiFetch(`/vendors/?${params}`, session.accessToken);
        setRows(data.results ?? data);
        setTotalRows(data.count ?? (Array.isArray(data) ? data.length : 0));
      } catch (e) {
        console.error("Failed to load vendors", e);
      } finally {
        setLoading(false);
      }
    },
    [session?.accessToken, page, pageSize, sortField, sortDirection]
  );

  // 🔹 Fetch Payment Terms for dropdown
  const fetchPaymentTerms = useCallback(async () => {
    if (!session?.accessToken) return;
    try {
      const data = await apiFetch(`/payment-terms/?page_size=1000`, session.accessToken);
      setPaymentTerms(data.results ?? data);
    } catch (e) {
      console.error("Failed to load payment terms", e);
    }
  }, [session?.accessToken]);

  useEffect(() => {
    if (!show) return;
    fetchVendors();
    fetchPaymentTerms();
  }, [show, page, pageSize, sortField, sortDirection, fetchVendors, fetchPaymentTerms]);

  const handleSearchClick = () => {
    setPage(1);
    fetchVendors(search.trim());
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

  const openEdit = (vendor: Vendor) => {
    setEditingId(vendor.id ?? null);
    setForm({
      number: vendor.number ?? "",
      display_name: vendor.display_name ?? "",
      address_line1: vendor.address_line1 ?? "",
      address_line2: vendor.address_line2 ?? "",
      city: vendor.city ?? "",
      state: vendor.state ?? "",
      country: vendor.country ?? "",
      postal_code: vendor.postal_code ?? "",
      phone_number: vendor.phone_number ?? "",
      email: vendor.email ?? "",
      website: vendor.website ?? "",
      tax_registration_number: vendor.tax_registration_number ?? "",
      currency_code: vendor.currency_code ?? "",
      irs_1099_code: vendor.irs_1099_code ?? "",
      payment_terms: vendor.payment_terms?.id?.toString() ?? "",
      tax_liable: vendor.tax_liable ?? true,
      blocked: vendor.blocked ?? "",
      balance: vendor.balance?.toString() ?? "0.00",
    });
    setErrors({});
    setFormOpen(true);
  };

  const closeForm = () => {
    resetForm();
    setFormOpen(false);
  };

  const validate = (draft: VendorForm = form): Errors => {
    const e: Errors = {};
    if (!draft.number.trim()) e.number = "Vendor number is required.";
    if (!draft.display_name.trim()) e.display_name = "Display name is required.";
    if (draft.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email))
      e.email = "Invalid email address.";
    return e;
  };

  const onField = <K extends keyof VendorForm>(key: K, value: VendorForm[K]) => {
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
        address_line1: form.address_line1 || null,
        address_line2: form.address_line2 || null,
        city: form.city || null,
        state: form.state || null,
        country: form.country || null,
        postal_code: form.postal_code || null,
        phone_number: form.phone_number || null,
        email: form.email || null,
        website: form.website || null,
        tax_registration_number: form.tax_registration_number || null,
        currency_code: form.currency_code || null,
        irs_1099_code: form.irs_1099_code || null,
        payment_terms: form.payment_terms ? parseInt(form.payment_terms) : null,
        tax_liable: form.tax_liable,
        blocked: form.blocked,
        balance: parseFloat(form.balance || "0"),
      };

      if (editingId) {
        await apiFetch(`/vendors/${editingId}/`, session.accessToken, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch(`/vendors/`, session.accessToken, {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      await fetchVendors();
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

  const columns: TableColumn<Vendor>[] = useMemo(
    () => [
      { name: "Number", selector: (r) => r.number, sortable: true },
      { name: "Name", selector: (r) => r.display_name, sortable: true },
      { name: "City", selector: (r) => r.city ?? "-", sortable: true },
      { name: "Country", selector: (r) => r.country ?? "-", sortable: true },
      { name: "Email", selector: (r) => r.email ?? "-", sortable: true },
      { name: "Payment Term", selector: (r) => r.payment_terms?.code ?? "-", sortable: true },
      { name: "Blocked", selector: (r) => r.blocked || "None", sortable: true },
      {
        name: "Balance",
        selector: (r) => r.balance ?? "0.00",
        sortable: true,
        style: { justifyContent: "flex-end" },
      },
    ],
    []
  );

  const handleSort = (col: any, dir: "asc" | "desc") => {
    const name = (col?.name || "").toLowerCase();
    const fieldMap: Record<string, string> = {
      number: "number",
      name: "display_name",
      city: "city",
      country: "country",
      email: "email",
      "payment term": "payment_terms__code",
      blocked: "blocked",
      balance: "balance",
    };
    setSortField(fieldMap[name] ?? "display_name");
    setSortDirection(dir);
  };

  return (
    <Modal show={show} onHide={onHide} size="xl" centered>
      <Modal.Header closeButton>
        <Modal.Title>Vendors</Modal.Title>
      </Modal.Header>

      <Modal.Body className="my-0 py-2 d-flex flex-column" style={{ minHeight: 500 }}>
        {formOpen ? (
          <div className="flex-grow-1 d-flex flex-column">
            <h6 className="fw-semibold mb-3 border-bottom pb-2">
              {editingId ? "Edit Vendor" : "Add New Vendor"}
            </h6>

            <Form noValidate className="flex-grow-1 d-flex flex-column">
              <Row className="mb-3">
                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Vendor Number *</Form.Label>
                    <Form.Control
                      type="text"
                      value={form.number}
                      onChange={(e) => onField("number", e.target.value)}
                      isInvalid={!!errors.number}
                      placeholder="e.g. VEND1001"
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
                      placeholder="Vendor Name"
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
                    <Form.Label>City</Form.Label>
                    <Form.Control
                      value={form.city}
                      onChange={(e) => onField("city", e.target.value)}
                    />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Country</Form.Label>
                    <Form.Control
                      value={form.country}
                      onChange={(e) => onField("country", e.target.value)}
                    />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Email</Form.Label>
                    <Form.Control
                      type="email"
                      value={form.email}
                      onChange={(e) => onField("email", e.target.value)}
                      isInvalid={!!errors.email}
                    />
                    <Form.Control.Feedback type="invalid">
                      {errors.email}
                    </Form.Control.Feedback>
                  </Form.Group>
                </Col>
              </Row>

              <Row className="mb-3">
                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Payment Terms</Form.Label>
                    <Form.Select
                      value={form.payment_terms}
                      onChange={(e) => onField("payment_terms", e.target.value)}
                    >
                      <option value="">—</option>
                      {paymentTerms.map((pt) => (
                        <option key={pt.id} value={pt.id}>
                          {pt.display_name}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>

                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Blocked</Form.Label>
                    <Form.Select
                      value={form.blocked}
                      onChange={(e) => onField("blocked", e.target.value)}
                    >
                      <option value="">None</option>
                      <option value="Payment">Payment</option>
                      <option value="All">All</option>
                    </Form.Select>
                  </Form.Group>
                </Col>

                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Balance</Form.Label>
                    <Form.Control
                      type="number"
                      step="0.01"
                      min="0"
                      value={form.balance}
                      onChange={(e) => onField("balance", e.target.value)}
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={4}>
                  <Form.Check
                    type="checkbox"
                    id="taxLiable"
                    label="Tax Liable"
                    checked={form.tax_liable}
                    onChange={(e) => onField("tax_liable", e.target.checked)}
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
                    placeholder="Search vendors..."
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
