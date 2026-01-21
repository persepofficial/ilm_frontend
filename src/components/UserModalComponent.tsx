"use client";

/**
 * ===============================================================
 * UserModalComponent
 * ===============================================================
 * PURPOSE:
 * Displays a paginated table of users inside a modal.
 * Uses Django REST Framework’s pagination (`count`, `next`, `previous`, `results`)
 * and React Data Table’s server-side pagination controls.
 */

import React, { useState, useEffect, useCallback } from "react";
import { Modal, Spinner, Button, Form, Row, Col, Card, Table, Badge, Alert } from "react-bootstrap";
import DataTable, { TableColumn } from "react-data-table-component";
import { apiFetch } from "@/lib/api";
import { useSession } from "next-auth/react";
import { Eye, Pencil, Trash2 } from "lucide-react";

// -------------------- User - type -------------------------------------------------
type User = {
    id: number;
    username: string;
    email: string;
    first_name: string;
    last_name: string;
    full_name: string;
    role: string;
    role_display: string;
    is_active: boolean;
    is_staff: boolean;
    is_superuser: boolean;
    last_login: string;
    date_joined: string;
    last_login_display: string;
    date_joined_display: string;
};

// -------------------- PermissionsCardProps - interface --------------------
interface PermissionsCardProps {
    accessToken: string;
    user_id: number;
}

// -------------------- PermissionsCardProps - component --------------------------
export function PermissionsCard({ accessToken, user_id }: PermissionsCardProps) {
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [permissionsList, setPermissionsList] = useState<any[]>([]);
    const [selectedPermissions, setSelectedPermissions] = useState<number[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    // 🔹 Fetch permissions
    useEffect(() => {
        if (!accessToken || !user_id) return;
        setLoading(true);
        setError(null);

        Promise.all([
            apiFetch(`/users/permissions/`, accessToken),
            apiFetch(`/users/${user_id}/permissions/`, accessToken),
        ])
            .then(([allPerms, userPerms]) => {
                setPermissionsList(allPerms);
                const userPermIds = (userPerms?.permissions || []).map((p: any) => p.id);
                setSelectedPermissions(userPermIds);
            })
            .catch(() => setError("Failed to load permissions"))
            .finally(() => setLoading(false));

    }, [accessToken, user_id]);

    // 🔹 Group by app label
    const groupedPermissions = permissionsList
        .sort((a, b) => a.readable_app_label.localeCompare(b.readable_app_label))
        .reduce((acc, perm) => {
            if (!acc[perm.readable_app_label]) acc[perm.readable_app_label] = [];
            acc[perm.readable_app_label].push(perm);
            return acc;
        }, {} as Record<string, any[]>);

    // 🔹 Helper: deduplicate once safely
    const dedupe = (arr: number[]) => Array.from(new Set(arr));

    // 🔹 Toggle entire app group
    const handleToggleGroup = (appLabel: string, checked: boolean) => {
        const groupIds = groupedPermissions[appLabel].map((p) => p.id);

        setSelectedPermissions((prev) => {
            if (checked) {
                // Add all in this group (deduped)
                return dedupe([...prev, ...groupIds]);
            } else {
                // Remove all in this group
                return prev.filter((id) => !groupIds.includes(id));
            }
        });
    };

    // 🔹 Toggle a single permission
    const handleTogglePermission = (permId: number, checked: boolean) => {
        setSelectedPermissions((prev) => {
            if (checked) {
                // Add it only once
                return dedupe([...prev, permId]);
            } else {
                // Remove it
                return prev.filter((id) => id !== permId);
            }
        });
    };

    // 🔹 Save selected permissions (dedupe before sending)
    const handleSavePermissions = async () => {
        setSaving(true);
        setSuccess(null);
        setError(null);

        try {
            const uniqueIds = dedupe(selectedPermissions); // ✅ final cleanup before send

            const res = await apiFetch(`/users/${user_id}/update-permissions/`, accessToken, {
                method: "PATCH",
                body: JSON.stringify({ permission_ids: uniqueIds }),
            });

            setSuccess(`✅ Permissions updated (${uniqueIds.length} total)`);
            console.log("Saved permissions:", res);
        } catch (err) {
            console.error("Save failed:", err);
            setError("❌ Failed to save permissions");
        } finally {
            setSaving(false);
        }
    };

    // 🔹 Render
    return (
        <Card className="shadow-sm border-0">
            <Card.Header className="bg-light fw-semibold d-flex justify-content-between align-items-center">
                <span>Permissions</span>
                <Button
                    variant="outline-primary"
                    size="sm"
                    disabled={saving || loading}
                    onClick={handleSavePermissions}
                >
                    {saving ? "Saving..." : "Save Changes"}
                </Button>
            </Card.Header>

            <Card.Body className="p-3">
                {loading ? (
                    <div className="text-center py-4">
                        <Spinner animation="border" variant="primary" />
                    </div>
                ) : error ? (
                    <p className="text-danger text-center">{error}</p>
                ) : (
                    Object.entries(groupedPermissions).map(([appLabel, perms]) => {
                        const allSelected = perms.every((p) =>
                            selectedPermissions.includes(p.id)
                        );
                        const someSelected =
                            !allSelected &&
                            perms.some((p) => selectedPermissions.includes(p.id));

                        return (
                            <div key={appLabel} className="mb-4">
                                <div className="d-flex align-items-center border-bottom pb-2 mb-2">
                                    <Form.Check
                                        type="checkbox"
                                        id={`app-${appLabel}`}
                                        label={<strong>{appLabel}</strong>}
                                        className="me-2"
                                        checked={allSelected}
                                        ref={(input) => {
                                            if (input) input.indeterminate = someSelected;
                                        }}
                                        onChange={(e) =>
                                            handleToggleGroup(appLabel, e.target.checked)
                                        }
                                    />
                                </div>

                                <div className="ms-4">
                                    {perms.map((p) => (
                                        <div key={p.id} className="d-flex align-items-center mb-1">
                                            <Form.Check
                                                type="checkbox"
                                                id={`perm-${p.id}`}
                                                label={p.name}
                                                className="me-2"
                                                checked={selectedPermissions.includes(p.id)}
                                                onChange={(e) =>
                                                    handleTogglePermission(
                                                        p.id,
                                                        e.target.checked
                                                    )
                                                }
                                            />
                                            <Badge bg="light" text="dark" className="ms-auto border">
                                                {p.codename}
                                            </Badge>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })
                )}

                {success && <div className="text-success text-center mt-3">{success}</div>}
            </Card.Body>
        </Card>
    );
}

// -------------------- UserManagerPageComponentProps - interface --------------------
interface UserDetailModalComponentProps {
    accessToken
    user_id
    show: boolean; // Controls modal visibility
    onHide: (user_id?: number | null) => void;  // 👈 allow optional param
}

// -------------------- UserDetailModalComponent - component --------------------------
export function UserDetailModalComponent({ accessToken, user_id, show, onHide }: UserDetailModalComponentProps) {
    const [formData, setFormData] = useState<Partial<User>>({});
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});


    // 🔹 Fetch user details
    useEffect(() => {
        if (!show) return;

        if (!user_id) {
            console.log('Hello')
            // ✅ Clear form for new user
            setFormData({
                first_name: "",
                last_name: "",
                email: "",
                role: "staff",
                is_active: true,
            });
            setError(null);
            setSuccess(false);
            return;
        }
        setLoading(true);
        setError(null);
        setSuccess(false);

        console.log('useEffect user_id', user_id)

        apiFetch(`/users/${user_id}/`, accessToken)
            .then((res) => setFormData(res))
            .catch(() => setError("Failed to load user details"))
            .finally(() => setLoading(false));
    }, [show, user_id, accessToken]);

    // 🔹 Handle form change
    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    // 🔹 Handle save
    const handleSave = async () => {
        setSaving(true);
        setError(null);
        setFieldErrors({});
        setSuccess(false);

        // ✅ Basic client-side validation
        const localErrors: Record<string, string[]> = {};
        if (!formData.email || !formData.email.includes("@")) {
            localErrors.email = ["Please enter a valid email address."];
        }
        if (!formData.first_name?.trim()) {
            localErrors.first_name = ["First name is required."];
        }
        if (!formData.last_name?.trim()) {
            localErrors.last_name = ["Last name is required."];
        }

        if (Object.keys(localErrors).length > 0) {
            setFieldErrors(localErrors);
            setSaving(false);
            return;
        }

        try {
            let res;
            if (user_id) {
                res = await apiFetch(`/users/${user_id}/`, accessToken, {
                    method: "PUT",
                    body: JSON.stringify(formData),
                });
            } else {
                const payload = {
                    ...formData,
                    username: formData.email,
                    password: Math.random().toString(36).slice(-12),
                };
                console.log("payload", payload);
                res = await apiFetch(`/users/`, accessToken, {
                    method: "POST",
                    body: JSON.stringify(payload),
                });
            }

            // ✅ Success
            setFormData(res);
            setSuccess(true);
            setTimeout(() => setSuccess(false), 2000);
            onHide();
        } catch (err: any) {
            console.group("🧱 Save error debug");
            console.error("Raw error object:", err);
            console.log("Type of error:", typeof err);

            // ✅ Ensure we have an object
            let parsedErr: any = err;

            try {
                if (typeof err === "string") {
                    // Remove the leading "HTTP 400: " or similar prefixes
                    const jsonString = err.replace(/^HTTP\s\d{3}:\s*/, "").trim();

                    // Try to parse JSON part of the string
                    parsedErr = JSON.parse(jsonString);
                } else if (err instanceof Error && err.message?.startsWith("HTTP")) {
                    // Handle case where error is Error object with message like "HTTP 400: {...}"
                    const jsonString = err.message.replace(/^HTTP\s\d{3}:\s*/, "").trim();
                    parsedErr = JSON.parse(jsonString);
                } else if (typeof err !== "object" || err === null) {
                    // Fallback non-object case
                    parsedErr = { detail: String(err) };
                }
            } catch {
                // Parsing failed — fallback
                parsedErr = { detail: "An unexpected error occurred." };
            }

            // --- Normalize username -> email ---
            if (parsedErr.username && !parsedErr.email) {
                parsedErr.email = parsedErr.username;
                delete parsedErr.username;
                console.log("Mapped username → email:", parsedErr.email);
            }

            // --- Field-level errors (dict of arrays) ---
            if (parsedErr && typeof parsedErr === "object" && Object.keys(parsedErr).length > 0) {
                setFieldErrors(parsedErr);
                console.log("✅ Set field errors:", parsedErr);
                console.groupEnd();
                return;
            }

            // --- DRF top-level 'detail' message ---
            if (parsedErr.detail) {
                setError(parsedErr.detail);
                console.log("✅ Set top-level error:", parsedErr.detail);
                console.groupEnd();
                return;
            }

            // --- Fallback ---
            setError("Failed to save user. Please try again.");
            console.warn("⚠️ Used fallback error message.");
            console.groupEnd();
        } finally {
            setSaving(false);
        }
    };


    // 🔹 Modal layout
    return (
        <Modal show={show} onHide={() => { onHide(user_id) }} centered size="lg" backdrop="static">
            <Modal.Header closeButton>
                {user_id ? (<Modal.Title>Edit User Details</Modal.Title>) : (<Modal.Title>Add User</Modal.Title>)}
            </Modal.Header>

            <Modal.Body>
                {loading ? (
                    <div className="d-flex justify-content-center align-items-center py-5">
                        <Spinner animation="border" />
                    </div>
                ) : (
                    <Form>

                        {error && <Alert variant="danger" className="mb-3">{error}</Alert>}
                        {success && <Alert variant="success" className="mb-3">User saved successfully!</Alert>}

                        <Row className="mb-3">
                            <Col md={6}>
                                <Form.Group>
                                    <Form.Label>First Name</Form.Label>
                                    <Form.Control
                                        name="first_name"
                                        value={formData.first_name || ""}
                                        onChange={handleChange}
                                    />
                                    {fieldErrors.first_name && (
                                        <div className="text-danger small mt-1">{fieldErrors.first_name.join(", ")}</div>
                                    )}
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group>
                                    <Form.Label>Last Name</Form.Label>
                                    <Form.Control
                                        name="last_name"
                                        value={formData.last_name || ""}
                                        onChange={handleChange}
                                    />
                                    {fieldErrors.last_name && (
                                        <div className="text-danger small mt-1">{fieldErrors.last_name.join(", ")}</div>
                                    )}
                                </Form.Group>
                            </Col>
                        </Row>

                        <Form.Group className="mb-3">
                            <Form.Label>Email</Form.Label>
                            <Form.Control
                                type="email"
                                name="email"
                                value={formData.email || ""}
                                onChange={handleChange}
                                disabled={user_id}
                            />
                            {fieldErrors.email && (
                                <div className="text-danger small mt-1">{fieldErrors.email.join(", ")}</div>
                            )}
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Role</Form.Label>
                            <Form.Select
                                name="role"
                                value={formData.role || ""}
                                onChange={handleChange}
                            >
                                <option value="staff">Staff</option>
                                <option value="manager">Manager</option>
                                <option value="admin">Administrator</option>
                            </Form.Select>
                            {fieldErrors.role && (
                                <div className="text-danger small mt-1">{fieldErrors.role.join(", ")}</div>
                            )}
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Check
                                type="switch"
                                id="is_active"
                                name="is_active"
                                label="Active"
                                onChange={handleChange}
                                disabled={user_id === null} // ✅ disable if new user
                                checked={user_id === null ? true : (formData.is_active ?? false)} // ✅ checked if new user

                            />
                            {fieldErrors.is_active && (
                                <div className="text-danger small mt-1">{fieldErrors.is_active.join(", ")}</div>
                            )}
                        </Form.Group>
                    </Form>
                )}
            </Modal.Body>

            <Modal.Footer>
                <Button variant="secondary" onClick={() => { onHide(user_id) }}>
                    Close
                </Button>
                <Button variant="primary" onClick={handleSave} disabled={saving || loading}>
                    {user_id === null ? (saving ? <Spinner animation="border" size="sm" /> : "Add User") : (saving ? <Spinner animation="border" size="sm" /> : "Save Changes")}
                </Button>
            </Modal.Footer>
        </Modal>
    );
}


// -------------------- UserManagerPageComponentProps - interface --------------------
interface UserManagerPageComponentProps {
    accessToken?: string;
    userManagerData;
    onBack;
    openNewModal;
    closeNewModal;
}

// -------------------- UserManagerPageComponent - component --------------------------
export function UserManagerPageComponent({ accessToken, userManagerData, onBack, openNewModal, closeNewModal }: UserManagerPageComponentProps) {
    const [user, setUser] = useState<User>(userManagerData);
    const [groups, setGroups] = useState([]);
    const [permissions, setPermissions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [totalRows, setTotalRows] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [userDetailModalComponentShow, setUserDetailModalComponentShow] = useState(false);



    // 🔹 Fetch user details
    useEffect(() => {
        // console.log('Hello')
        if (!accessToken || !userManagerData?.id) return;
        setLoading(true);

        apiFetch(`/users/${userManagerData.id}/`, accessToken)
            .then((res) => {

                console.log('res => ', res)
                setUser(res)
            })
            .catch(() => setError("Failed to load user details"))
            .finally(() => setLoading(false));
    }, [accessToken, userDetailModalComponentShow]);


    // ===============================================================
    // 🔹 Render
    // ===============================================================
    return (
        <>
            <div className="container-fluid">
                {/* 🔙 Back button */}
                <div className="d-flex justify-content-between align-items-center mb-3 border-bottom pb-3">
                    <h5 className="m-0">Manage User Information</h5>
                    <Button variant="secondary" size="sm" onClick={onBack}>
                        ← Back to Users
                    </Button>
                </div>

                <Row className="g-3">
                    {/* ==============================
                        👤 USER PROFILE SUMMARY
                    =============================== */}
                    <Col lg={4} md={5}>
                        <Card className="shadow-sm border-0 h-100">
                            <Card.Header className="bg-light fw-semibold d-flex justify-content-between align-items-center">
                                User Details

                                <Button variant="outline-primary" size="sm" onClick={() => {
                                    console.log('in the buttotn')
                                    openNewModal()
                                    setUserDetailModalComponentShow(true)
                                }}>
                                    Edit
                                </Button>
                            </Card.Header>
                            <Card.Body>
                                <div className="mb-3">
                                    <h5 className="mb-0">{user.full_name}</h5>
                                    {/* <small className="text-muted">@{user.username}</small> */}
                                </div>
                                <p className="mb-1">
                                    <strong>Email:</strong> {user.email}
                                </p>
                                <p className="mb-1">
                                    <strong>Role:</strong> {user.role_display}
                                </p>
                                <p className="mb-1">
                                    <strong>Status:</strong>{" "}
                                    {user.is_active ? (
                                        <Badge bg="success">Active</Badge>
                                    ) : (
                                        <Badge bg="secondary">Inactive</Badge>
                                    )}
                                </p>
                                <p className="mb-1">
                                    <strong>Staff:</strong>{" "}
                                    {user.is_staff ? "✅" : "❌"} &nbsp; | &nbsp;
                                    <strong>Superuser:</strong> {user.is_superuser ? "✅" : "❌"}
                                </p>
                                <hr />
                                <p className="mb-1">
                                    <strong>Last Login:</strong> {user.last_login_display || "—"}
                                </p>
                                <p className="mb-0">
                                    <strong>Date Joined:</strong> {user.date_joined_display || "—"}
                                </p>
                            </Card.Body>
                        </Card>
                    </Col>

                    {/* 
                    ==============================
                    🧩 GROUPS & PERMISSIONS TABLES
                    =============================== 
                    */}
                    <Col lg={8} md={7}>
                        <Row className="g-3">
                            {/* Groups Table */}
                            {/* <Col xs={12}>
                                <Card className="shadow-sm border-0">
                                    <Card.Header className="bg-light fw-semibold d-flex justify-content-between align-items-center">
                                        <span>Assigned Groups</span>
                                        <Button variant="outline-primary" size="sm">
                                            + Add Group
                                        </Button>
                                    </Card.Header>
                                    <Card.Body className="p-0">
                                        <Table striped hover responsive className="mb-0">
                                            <thead className="table-light">
                                                <tr>
                                                    <th>Name</th>
                                                    <th>Description</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {groups.length > 0 ? (
                                                    groups.map((g) => (
                                                        <tr key={g.id}>
                                                            <td>{g.name}</td>
                                                            <td>{g.description || "—"}</td>
                                                        </tr>
                                                    ))
                                                ) : (
                                                    <tr>
                                                        <td colSpan={2} className="text-center py-4">
                                                            No groups assigned
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </Table>
                                    </Card.Body>
                                </Card>
                            </Col> */}

                            {/* Permissions Table */}
                            <Col xs={12}>
                                <PermissionsCard
                                    accessToken={accessToken}
                                    user_id={user.id}
                                />
                            </Col>
                        </Row>
                    </Col>
                </Row>
            </div>


            <UserDetailModalComponent
                accessToken={accessToken}
                user_id={user.id}
                show={userDetailModalComponentShow}                 // ✅ actual boolean state
                onHide={() => {
                    closeNewModal()
                    setUserDetailModalComponentShow(false)
                }} // ✅ close handler
            />
        </>
    );
}

// -------------------- UserTableComponentProps - interface ---------------------------
interface UserTableComponentProps {
    searchTerm: string;
    accessToken?: string;
    onView?: (user: User) => void;
}

// -------------------- UserTableComponent - component --------------------------------
export function UserTableComponent({ searchTerm, accessToken, onView }: UserTableComponentProps) {
    const [data, setData] = useState<User[]>([]);
    const [loading, setLoading] = useState(false);
    const [totalRows, setTotalRows] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(20);

    // ===============================================================
    // 🔹 Fetch Users from Django API (Server-side Pagination)
    // ===============================================================
    const fetchUsers = useCallback(
        async (page = 1, perPage = 20, term = "") => {
            try {
                setLoading(true);
                const res = await apiFetch(
                    `/users/?page=${page}&page_size=${perPage}&search=${encodeURIComponent(term)}`,
                    accessToken
                );
                setData(res?.results || []);
                setTotalRows(res?.count || 0);
            } catch (err) {
                console.error("❌ Failed to fetch User list:", err);
            } finally {
                setLoading(false);
            }
        },
        [accessToken]
    );

    // ✅ Refetch whenever pagination or search term changes
    useEffect(() => {
        fetchUsers(currentPage, rowsPerPage, searchTerm);
    }, [fetchUsers, currentPage, rowsPerPage, searchTerm]);

    // ===============================================================
    // 🔹 DataTable Columns
    // ===============================================================
    const columns: TableColumn<User>[] = [
        { name: "Full Name", selector: (row) => row.full_name?.trim() || "-", sortable: true, width: "250px" },
        { name: "Username", selector: (row) => row.username || "-", sortable: true, width: "250px" },
        { name: "Email", selector: (row) => row.email || "-", sortable: true, width: "250px" },
        { name: "Role", selector: (row) => row.role_display || "—", sortable: true, center: true, width: "150px" },
        { name: "Active", selector: (row) => (row.is_active ? "✅" : "❌"), sortable: true, center: true, width: "100px" },
        { name: "Staff", selector: (row) => (row.is_staff ? "✅" : "❌"), sortable: true, center: true, width: "150px" },
        { name: "Super User", selector: (row) => (row.is_superuser ? "✅" : "❌"), sortable: true, center: true, width: "150px" },
        { name: "Last Login", selector: (row) => row.last_login_display || "-", sortable: true, width: "250px" },
        { name: "Date Joined", selector: (row) => row.date_joined_display || "-", sortable: true, width: "250px" },
    ];

    // ===============================================================
    // 🔹 Render
    // ===============================================================
    return (
        <DataTable
            columns={columns}
            data={data}
            progressPending={loading}
            pagination
            paginationServer
            paginationTotalRows={totalRows}
            paginationPerPage={rowsPerPage}
            paginationDefaultPage={currentPage}
            onChangePage={setCurrentPage}
            onChangeRowsPerPage={(newPerPage) => {
                setRowsPerPage(newPerPage);
                setCurrentPage(1);
            }}
            highlightOnHover
            pointerOnHover
            striped
            dense
            responsive
            persistTableHead
            noDataComponent={<div style={{ paddingTop: "250px" }}>No users found</div>}
            // 🔹 NEW: handle row click
            onRowClicked={(row, event) => {
                // console.log("Row clicked:", row);
                // example actions:
                // openUserDetailsModal(row);
                // navigate(`/users/${row.id}`);

                onView(row)
            }}
        />
    );
}

// -------------------- UserModalComponentProps - interface ---------------------------
interface UserModalComponentProps {
    show: boolean; // Controls modal visibility
    onHide: () => void; // Called when modal closes
}

// -------------------- UserModalComponent - component ---------------------------------
export default function UserModalComponent({ show, onHide }: UserModalComponentProps) {
    const { data: session } = useSession();
    const accessToken = session?.accessToken;
    const [searchInput, setSearchInput] = useState("");
    const [currentView, setCurrentView] = useState("user_table");
    const [userManagerData, setUserManagerData] = useState(null)
    const [modalZIndex, setModalZIndex] = useState(null)
    const [backDropZIndex, setBackDropZIndex] = useState(null)
    const [debouncedSearch, setDebouncedSearch] = useState(searchInput);
    const [userDetailModalComponentShow, setUserDetailModalComponentShow] = useState(false);
    const [tableRefreshKey, setTableRefreshKey] = useState(0);

    useEffect(() => {
        const handler = setTimeout(() => setDebouncedSearch(searchInput), 400);
        return () => clearTimeout(handler);
    }, [searchInput]);

    useEffect(() => {
        if (show) {
            setCurrentView("user_table");
            setSearchInput("");
        }
    }, [show]);


    const handleSetModalZIndex = (reduce_by) => {
        console.log('Reducing the z index of the modal => ', reduce_by)
        let modals = document.querySelectorAll(".modal.show");
        let backdrops = document.querySelectorAll(".modal-backdrop.show");


        if (modals.length > 0 && backdrops.length > 0) {

            const modalEl = modals[0] as HTMLElement;
            const backdropELEl = backdrops[0] as HTMLElement;

            if (modalEl instanceof Element) {

                const currentModalZIndex = window.getComputedStyle(modalEl).zIndex;
                const currentBackdropZIndex = window.getComputedStyle(backdropELEl).zIndex;

                console.log("currentModalZIndex:", currentModalZIndex);
                console.log("currentBackdropZIndex:", currentBackdropZIndex);

                const newCurrentModalZIndex = (parseInt(currentModalZIndex) - reduce_by).toString();
                const newCurrentBackdropZIndex = (parseInt(currentBackdropZIndex) - reduce_by).toString();



                console.log("newCurrentModalZIndex:", newCurrentModalZIndex);
                console.log("newCurrentBackdropZIndex:", newCurrentBackdropZIndex);

                modalEl.style.zIndex = newCurrentModalZIndex;
                backdropELEl.style.zIndex = newCurrentBackdropZIndex;

                if (reduce_by < 0) {
                    setCurrentView("user_manager");
                    setSearchInput("");

                }

            }
        }

    }

    return (
        <>
            <Modal show={show} onHide={onHide} size="fullscreen" centered backdrop="static">
                <Modal.Header closeButton>
                    <Modal.Title>Users, Groups, & Permissions Management</Modal.Title>
                </Modal.Header>

                <Modal.Body className="my-0 py-0 d-flex flex-column pt-4" style={{ minHeight: "500px" }}>
                    {currentView === "user_table" ? (
                        <>
                            {/* 🔍 Search bar + Action */}
                            <div className="d-flex justify-content-between align-items-center mb-3 border-bottom pb-3">
                                <Form.Control
                                    type="text"
                                    placeholder="Search..."
                                    value={searchInput}
                                    onChange={(e) => setSearchInput(e.target.value)}
                                    style={{ maxWidth: "250px" }}
                                />
                                <Button variant="primary" size="sm" onClick={() => {
                                    setUserDetailModalComponentShow(true)
                                    handleSetModalZIndex(100)
                                }}>
                                    + Add New
                                </Button>
                            </div>

                            {/* 🧱 Data Table */}
                            <UserTableComponent
                                key={tableRefreshKey}  // 👈 forces re-render + re-fetch
                                searchTerm={debouncedSearch}   // ✅ smooth typing, API fetch after pause
                                accessToken={accessToken}      // ✅ passes through auth token
                                onView={(row) => {
                                    setUserManagerData(row)
                                    setCurrentView('user_manager')
                                    console.log(row, currentView)
                                }}
                            />
                        </>
                    ) : currentView === "user_manager" ? (
                        <UserManagerPageComponent
                            accessToken={accessToken}
                            userManagerData={userManagerData}
                            onBack={() => { setCurrentView('user_table') }}
                            openNewModal={() => handleSetModalZIndex(100)}
                            closeNewModal={() => handleSetModalZIndex(-100)}
                        />
                    ) : (
                        <div>No View Selected</div>
                    )}
                </Modal.Body>
            </Modal>

            <UserDetailModalComponent
                accessToken={accessToken}
                user_id={null}
                show={userDetailModalComponentShow}
                onHide={(maybeUserId) => {
                    handleSetModalZIndex(-100);

                    // if modal closed without passing a user id
                    if (!maybeUserId) {
                        setCurrentView("user_table");
                        console.log("✅ User saved — refreshing table...");
                        setTableRefreshKey((prev) => prev + 1);  // 👈 triggers table refresh
                    } else {
                        console.log("Closed with user id:", maybeUserId);
                    }

                    setUserDetailModalComponentShow(false);
                }}
            />

        </>
    );
}