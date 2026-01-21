"use client";

import React, { useEffect, useCallback, useState } from "react";
import DataTable from "react-data-table-component";
import { Spinner, Form, Row, Col, ButtonGroup, Button, DropdownButton, Dropdown } from "react-bootstrap";
import { Funnel, Plus, Send } from "react-bootstrap-icons";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { downloadPurchaseOrderReport, fetchPurchaseOrderList } from "@/lib/services/purchase_order";
import { PurchaseOrderListColumns } from "../../components/PurchaseOrderListColumns";
import { PurchaseOrderFilters } from "@/types/PurchaseOrderFilters";
import { PurchaseOrderList } from "@/types/index";
import PurchaseOrderCreateEditModal from "@/components/PuchaseOrderCreateEditModal";
import FilterDrawer from "@/components/FilterDrawer";
import ApprovalRequestModal from "@/components/ApprovalRequestModal";
import PurchaseOrderTrackerReportModal from "@/components/PurchaseOrderTrackerReportModal";

export default function PurchaseOrderListPage() {
    const router = useRouter();
    const { data: session, status } = useSession();
    const accessToken = session?.accessToken as string | undefined;

    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(10);
    const [sortField, setSortField] = useState("order_date");
    const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
    const [search, setSearch] = useState("");
    const [data, setData] = useState<PurchaseOrderList[]>([]);
    const [totalRows, setTotalRows] = useState(0);
    const [showPurchaseOrderCreateEditModal, setShowPurchaseOrderCreateEditModal] = useState(false);
    const [showFilterDrawer, setShowFilterDrawer] = useState(false);
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [filters, setFilters] = useState<PurchaseOrderFilters>({
        order_date_from: "",
        order_date_to: "",
        total_amount_min: "",
        total_amount_max: "",
        search: "",
        status: "",
        company_code: [],
        vendor: "",
        country: [],
    });
    const [showApprovalRequestModal, setShowApprovalRequestModal] = useState(false);
    const [showTrackerModal, setShowTrackerModal] = useState(false);
    const [reportDownloading, setReportDownloading] = useState(false);

    const isDefaultFilters = Object.entries(filters).every(([key, val]) => {
        if (Array.isArray(val)) return val.length === 0;  // for arrays like company_code, country
        return val === "" || val === null;
    });

    useEffect(() => {

        const t = setTimeout(() => setDebouncedSearch(search.trim()), 500);

        return () => clearTimeout(t);

    }, [search]);

    const refreshPurchaseOrderList = useCallback(async () => {
        if (!accessToken) {
            console.warn("⚠️ No access token available, skipping fetch");
            return;
        }

        try {
            setLoading(true);
            // ✅ Build query params from filters
            const params = new URLSearchParams();

            // console.log('refreshPurchaseOrderList->filters', filters);

            if (filters.search) params.append("search", filters.search);
            if (filters.status) params.append("status", filters.status);
            if (filters.order_date_from) params.append("order_date_from", filters.order_date_from);
            if (filters.order_date_to) params.append("order_date_to", filters.order_date_to);
            if (filters.total_amount_min) params.append("total_amount_min", filters.total_amount_min);
            if (filters.total_amount_max) params.append("total_amount_max", filters.total_amount_max);
            if (filters.vendor) params.append("vendor", filters.vendor);

            if (filters.company_code.length > 0) {
                params.append("company_code", filters.company_code.join(","));
            }

            if (filters.country.length > 0) {
                params.append("country", filters.country.join(","));
            }


            // console.log('params', params.toString());

            const { results, total } = await fetchPurchaseOrderList(
                accessToken,
                page,
                perPage,
                sortField,
                sortDirection,
                debouncedSearch,
                params.toString() // extra filters
            );
            setData(results);
            setTotalRows(total);
        } catch (error) {
            console.error("❌ Failed to load purchase order list:", error);
            setData([]);
        } finally {
            setLoading(false);
        }
    }, [accessToken, page, perPage, sortField, sortDirection, filters, debouncedSearch]);


    useEffect(() => {
        if (status !== "authenticated" || !accessToken) return;
        refreshPurchaseOrderList();
    }, [status, accessToken, refreshPurchaseOrderList]);

    const handleDownloadReport = useCallback(async () => {
        if (!accessToken || reportDownloading) return;

        try {
            setReportDownloading(true);
            const payload = await downloadPurchaseOrderReport(accessToken);
            if (!payload) return;

            const url = URL.createObjectURL(payload.blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = payload.filename;
            document.body.appendChild(link);
            link.click();
            link.remove();
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error("❌ Failed to download purchase order report:", error);
        } finally {
            setReportDownloading(false);
        }
    }, [accessToken, reportDownloading]);



    return (
        <>
            <div className="container-fluid py-3">

                <h2 className="fw-semibold mb-2">Purchase Orders</h2>

                <p className="text-muted mb-4">View, filter, and manage all purchase orders.</p>

                <Row className="align-items-center mb-3 pb-2 border-bottom">

                    <Col md="6">

                        <Form.Control
                            type="text"
                            placeholder="Search by PO number, vendor, or company..."
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                        />

                    </Col>

                    <Col md="6" className="text-end">
                        <ButtonGroup>
                            <Button variant={isDefaultFilters ? "primary" : "secondary"} className="fw-semibold px-4" onClick={() => setShowFilterDrawer(true)}>
                                <Funnel size={12} /> Filter
                            </Button>

                            <DropdownButton
                                as={ButtonGroup}
                                title="More Actions"
                                variant="primary"
                                id="dropdown-actions"
                                align="end"
                            >
                                <Dropdown.Item onClick={() => setShowPurchaseOrderCreateEditModal(true)}>Add Purchase Order</Dropdown.Item>
                                <Dropdown.Divider />
                                <Dropdown.Item onClick={() => setShowApprovalRequestModal(true)}>Send Approval Request</Dropdown.Item>
                                <Dropdown.Item>Approve Approval Requests</Dropdown.Item>
                                <Dropdown.Divider />
                                <Dropdown.Item>Print Purchase Orders</Dropdown.Item>
                                <Dropdown.Item onClick={() => setShowTrackerModal(true)}>
                                    Download PO Tracker Report
                                </Dropdown.Item>
                                <Dropdown.Item
                                    onClick={handleDownloadReport}
                                    disabled={reportDownloading}
                                >
                                    {reportDownloading
                                        ? "Generating report..."
                                        : "Download PO Lot Status Report"}
                                </Dropdown.Item>
                            </DropdownButton>
                        </ButtonGroup>
                    </Col>

                </Row>

                <DataTable
                    columns={PurchaseOrderListColumns}
                    data={data}
                    progressPending={loading || status === "loading"}
                    progressComponent={

                        <div className="text-center" style={{ paddingTop: "150px" }}>

                            <Spinner animation="border" /> <span className="ms-2 text-muted">Loading...</span>

                        </div>

                    }
                    pagination
                    paginationServer
                    paginationTotalRows={totalRows}
                    paginationPerPage={perPage}
                    onChangePage={(p) => setPage(p)}
                    onChangeRowsPerPage={(newPerPage, newPage) => {
                        setPerPage(newPerPage);
                        setPage(newPage);
                    }}
                    sortServer
                    onSort={(column, sortDirection) => {
                        const field = (column.id || column.selector)?.toString();
                        if (field) {
                            setSortField(field);
                            setSortDirection(sortDirection as "asc" | "desc");
                        }
                    }}
                    highlightOnHover
                    striped
                    dense
                    pointerOnHover
                    onRowClicked={(row) => {
                        if (row.id) {
                            router.prefetch(`/purchase-orders/${row.id}`);
                            router.push(`/purchase-orders/${row.id}`);
                        }
                    }}
                    noDataComponent={
                        !loading ? (

                            <div className="text-muted py-4">No Purchase Orders Found.</div>

                        ) : null
                    }

                />
            </div>

            <PurchaseOrderCreateEditModal
                show={showPurchaseOrderCreateEditModal}
                onHide={() => setShowPurchaseOrderCreateEditModal(false)}
                mode="create"
                onSaved={refreshPurchaseOrderList}
            />

            <FilterDrawer
                accessToken={accessToken}
                show={showFilterDrawer}
                onHide={() => setShowFilterDrawer(false)}
                filters={filters}
                setFilters={setFilters}
                onFilter={() => {
                    setShowFilterDrawer(false);
                    refreshPurchaseOrderList();
                }}
            />

            <PurchaseOrderTrackerReportModal
                show={showTrackerModal}
                onHide={() => setShowTrackerModal(false)}
                accessToken={accessToken}
            />

            <ApprovalRequestModal
                show={showApprovalRequestModal}
                onHide={() => setShowApprovalRequestModal(false)}
                onSend={() => { }}
            />
        </>
    );
}
