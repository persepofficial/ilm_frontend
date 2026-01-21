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

type Account = {
    id?: number;
    number: string;
    display_name: string;
    category: string | null;
    subcategory: string | null;
    account_type: "Posting" | "Heading" | "Total" | "BeginTotal" | "EndTotal";
    totaling?: string | null;
    direct_posting: boolean;
    blocked: boolean;
    balance_at_date?: string | number;
};

type AccountForm = {
    number: string;
    display_name: string;
    category: string;
    subcategory: string;
    account_type: "Posting" | "Heading" | "Total" | "BeginTotal" | "EndTotal";
    totaling: string;
    direct_posting: boolean;
    blocked: boolean;
};

type Errors = Partial<Record<keyof AccountForm, string>>;

interface Props {
    show: boolean;
    onHide: () => void;
}

const CATEGORY_OPTIONS = [
    "Asset",
    "Liability",
    "Equity",
    "Income",
    "Expense",
    "CostOfGoodsSold",
    "OtherIncome",
    "OtherExpense",
] as const;

const SUBCATEGORY_OPTIONS = [
    "Bank",
    "AccountsReceivable",
    "OtherCurrentAsset",
    "FixedAsset",
    "OtherAsset",
    "AccountsPayable",
    "CreditCard",
    "OtherCurrentLiability",
    "LongTermLiability",
    "Equity",
    "RetainedEarnings",
    "Income",
    "OtherIncome",
    "Expense",
    "CostOfGoodsSold",
    "OtherExpense",
] as const;

const ACCOUNT_TYPE_OPTIONS = [
    "Posting",
    "Heading",
    "Total",
    "BeginTotal",
    "EndTotal",
] as const;

const INITIAL_FORM: AccountForm = {
    number: "",
    display_name: "",
    category: "",
    subcategory: "",
    account_type: "Posting",
    totaling: "",
    direct_posting: true,
    blocked: false,
};

function currency(val: string | number | undefined) {
    const n = Number(val ?? 0);
    return n.toLocaleString(undefined, { style: "currency", currency: "USD" });
}

export default function AccountModalComponent({ show, onHide }: Props) {
    const { data: session } = useSession();

    // table state
    const [rows, setRows] = useState<Account[]>([]);
    const [loading, setLoading] = useState(false);
    const [totalRows, setTotalRows] = useState(0);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [search, setSearch] = useState("");
    const [sortField, setSortField] = useState("number");
    const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

    // form/modal state
    const [formOpen, setFormOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [form, setForm] = useState<AccountForm>(INITIAL_FORM);
    const [errors, setErrors] = useState<Errors>({});
    const [saving, setSaving] = useState(false);

    // 🔹 Fetch list (server-side)
    const fetchAccounts = useCallback(
        async (manualSearch?: string) => {
            if (!session?.accessToken) return;
            setLoading(true);
            try {
                const params = new URLSearchParams({
                    page: String(page),
                    page_size: String(pageSize),
                    search: manualSearch ?? "", // 👈 if provided, use it
                    ordering: `${sortDirection === "desc" ? "-" : ""}${sortField}`,
                });

                const data = await apiFetch(`/accounts/?${params.toString()}`, session.accessToken);
                setRows(data.results ?? data);
                setTotalRows(data.count ?? (Array.isArray(data) ? data.length : 0));
            } catch (e) {
                console.error("Failed to load accounts", e);
            } finally {
                setLoading(false);
            }
        },
        [session?.accessToken, page, pageSize, sortField, sortDirection]
    );

    // 🔹 Trigger fetch when modal opens or pagination/sort changes
    useEffect(() => {
        if (!show) return;
        fetchAccounts();
    }, [show, page, pageSize, sortField, sortDirection, fetchAccounts]);

    // 🔹 Manual search button (no debounce)
    const handleSearchClick = () => {
        setPage(1);
        fetchAccounts(search.trim());
    };

    // form helpers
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

    const openEdit = (acc: Account) => {
        setEditingId(acc.id!);
        setForm({
            number: acc.number ?? "",
            display_name: acc.display_name ?? "",
            category: acc.category ?? "",
            subcategory: acc.subcategory ?? "",
            account_type: (acc.account_type as AccountForm["account_type"]) ?? "Posting",
            totaling: acc.totaling ?? "",
            direct_posting: !!acc.direct_posting,
            blocked: !!acc.blocked,
        });
        setErrors({});
        setFormOpen(true);
    };

    const closeForm = () => {
        resetForm();
        setFormOpen(false);
    };

    const validate = (draft: AccountForm = form): Errors => {
        const e: Errors = {};
        if (!draft.number.trim()) e.number = "Account number is required.";
        else if (!/^\d+$/.test(draft.number.trim())) e.number = "Numbers only.";
        if (!draft.display_name.trim()) e.display_name = "Display name is required.";
        else if (draft.display_name.trim().length < 2) e.display_name = "Min 2 characters.";
        return e;
    };

    const onField = <K extends keyof AccountForm>(key: K, value: AccountForm[K]) => {
        const next = { ...form, [key]: value };
        setForm(next);
        setErrors(validate(next));
    };

    const canSubmit = useMemo(() => Object.keys(validate(form)).length === 0, [form]);

    // 🔹 API: create / update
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
                category: form.category || null,
                subcategory: form.subcategory || null,
                account_type: form.account_type,
                totaling: form.totaling || null,
                direct_posting: form.direct_posting,
                blocked: form.blocked,
            };

            if (editingId) {
                await apiFetch(`/accounts/${editingId}/`, session.accessToken, {
                    method: "PATCH",
                    body: JSON.stringify(payload),
                });
            } else {
                await apiFetch(`/accounts/`, session.accessToken, {
                    method: "POST",
                    body: JSON.stringify(payload),
                });
            }

            await fetchAccounts();
            closeForm();
        }
        catch (e: any) {
            console.error("Save failed", e);
        
            let parsed = null;
        
            // 🧠 Try to extract and parse JSON from e.message
            if (e?.message && typeof e.message === "string") {
                const jsonMatch = e.message.match(/{.*}/s); // match the {...} part
                if (jsonMatch) {
                    try {
                        parsed = JSON.parse(jsonMatch[0]);
                    } catch (err) {
                        console.error("Failed to parse error JSON", err);
                    }
                }
            }
        
            // If we successfully parsed validation errors
            if (parsed && typeof parsed === "object") {
                // console.log("Parsed API validation errors:", parsed);
                setErrors(
                    Object.fromEntries(
                        Object.entries(parsed).map(([k, v]) => [
                            k,
                            Array.isArray(v) ? v.join(", ") : String(v),
                        ])
                    )
                );
            } else {
                alert("An unexpected error occurred while saving.");
            }
        }
        finally {
            setSaving(false);
        }
    };

    // 🔹 Table columns
    const columns: TableColumn<Account>[] = useMemo(
        () => [
            { name: "Number", selector: (r) => r.number, sortable: true, grow: 0.6 },
            { name: "Name", selector: (r) => r.display_name, sortable: true, grow: 1.3 },
            { name: "Category", selector: (r) => r.category ?? "-", sortable: true },
            { name: "Subcategory", selector: (r) => r.subcategory ?? "-", sortable: true },
            { name: "Type", selector: (r) => r.account_type, sortable: true },
            {
                name: "Direct Posting",
                selector: (r) => (r.direct_posting ? "✅" : "❌"),
                // center: true,
                sortable: true,
            },
            {
                name: "Blocked",
                selector: (r) => (r.blocked ? "🚫" : "—"),
                // center: true,
                sortable: true,
            },
            {
                name: "Balance",
                selector: (r) => currency(r.balance_at_date),
                sortable: true,
                style: { justifyContent: "flex-end" },
            },
        ],
        []
    );

    const handleSort = (col: any, dir: "asc" | "desc") => {
        const name: string = (col?.name || "").toString().toLowerCase();
        const fieldMap: Record<string, string> = {
            "number": "number",
            "name": "display_name",
            "category": "category",
            "subcategory": "subcategory",
            "type": "account_type",
            "direct posting": "direct_posting",
            "blocked": "blocked",
            "balance": "balance_at_date",
        };
        const backendField = fieldMap[name] ?? "number";
        setSortField(backendField);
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
                <Modal.Title>Accounts</Modal.Title>
            </Modal.Header>

            <Modal.Body className="my-0 py-2 d-flex flex-column" style={{ minHeight: 500 }}>
                {formOpen ? (
                    // 🔹 Form View
                    <div className="flex-grow-1 d-flex flex-column">
                        <h6 className="fw-semibold mb-3 border-bottom pb-2">
                            {editingId ? "Edit Account" : "Add New Account"}
                        </h6>

                        <Form noValidate className="flex-grow-1 d-flex flex-column">
                            <Row className="mb-3">
                                <Col md={4}>
                                    <Form.Group>
                                        <Form.Label>Number *</Form.Label>
                                        <Form.Control
                                            type="text"
                                            value={form.number}
                                            onChange={(e) => onField("number", e.target.value)}
                                            isInvalid={!!errors.number}
                                            placeholder="e.g. 7000"
                                        />
                                        <Form.Control.Feedback type="invalid">
                                            {errors.number}
                                        </Form.Control.Feedback>
                                    </Form.Group>
                                </Col>

                                <Col md={8}>
                                    <Form.Group>
                                        <Form.Label>Name *</Form.Label>
                                        <Form.Control
                                            type="text"
                                            value={form.display_name}
                                            onChange={(e) => onField("display_name", e.target.value)}
                                            isInvalid={!!errors.display_name}
                                            placeholder="Account Name"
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
                                        <Form.Label>Category</Form.Label>
                                        <Form.Select
                                            value={form.category}
                                            onChange={(e) => onField("category", e.target.value)}
                                        >
                                            <option value="">—</option>
                                            {CATEGORY_OPTIONS.map((c) => (
                                                <option key={c} value={c}>{c}</option>
                                            ))}
                                        </Form.Select>
                                    </Form.Group>
                                </Col>

                                <Col md={4}>
                                    <Form.Group>
                                        <Form.Label>Subcategory</Form.Label>
                                        <Form.Select
                                            value={form.subcategory}
                                            onChange={(e) => onField("subcategory", e.target.value)}
                                        >
                                            <option value="">—</option>
                                            {SUBCATEGORY_OPTIONS.map((s) => (
                                                <option key={s} value={s}>{s}</option>
                                            ))}
                                        </Form.Select>
                                    </Form.Group>
                                </Col>

                                <Col md={4}>
                                    <Form.Group>
                                        <Form.Label>Account Type</Form.Label>
                                        <Form.Select
                                            value={form.account_type}
                                            onChange={(e) =>
                                                onField("account_type", e.target.value as AccountForm["account_type"])
                                            }
                                        >
                                            {ACCOUNT_TYPE_OPTIONS.map((t) => (
                                                <option key={t} value={t}>{t}</option>
                                            ))}
                                        </Form.Select>
                                    </Form.Group>
                                </Col>
                            </Row>

                            <Row className="mb-3">

                                <Col md={4} className="d-flex align-items-center gap-4 mt-2">
                                    <Form.Check
                                        type="checkbox"
                                        id="directPosting"
                                        label="Direct Posting"
                                        checked={form.direct_posting}
                                        onChange={(e) => onField("direct_posting", e.target.checked)}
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
                    // 🔹 Table View
                    <>
                        <Row className="align-items-center mb-3 pb-2 border-bottom">
                            <Col md={6}>
                                <InputGroup size="sm" style={{ maxWidth: 280 }}>
                                    <Form.Control
                                        type="text"
                                        placeholder="Search accounts..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        onKeyDown={(e) => e.key === "Enter" && handleSearchClick()} // 👈 nice touch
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
                    <Button variant="primary" size="sm" onClick={submit} disabled={!canSubmit || saving}>
                        {saving ? <Spinner animation="border" size="sm" /> : editingId ? "Update" : "Save"}
                    </Button>
                </Modal.Footer>
            )}
        </Modal>
    );
}
