"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Alert, Button, Col, Form, Modal, Row, Spinner } from "react-bootstrap";
import { fetchCompanyCodeList } from "@/lib/services/company_code";
import { fetchVendorList } from "@/lib/services/vendor";
import { downloadPOTrackerReport } from "@/lib/services/purchase_order";

const STATUS_OPTIONS = [
  { value: "", label: "All Statuses" },
  { value: "draft", label: "Draft" },
  { value: "proposed", label: "Proposed" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "open", label: "Open" },
  { value: "rejected", label: "Rejected" },
  { value: "closed", label: "Closed" },
];

const EXPORT_OPTIONS = [
  { value: "csv", label: "CSV" },
  { value: "xlsx", label: "XLSX" },
];

type Option = {
  value: number;
  label: string;
};

type Props = {
  show: boolean;
  onHide: () => void;
  accessToken?: string;
};

export default function PurchaseOrderTrackerReportModal({ show, onHide, accessToken }: Props) {
  const [vendorId, setVendorId] = useState("");
  const [companyCodeId, setCompanyCodeId] = useState("");
  const [status, setStatus] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [includeClosedLots, setIncludeClosedLots] = useState(false);
  const [format, setFormat] = useState("csv");
  const [vendorOptions, setVendorOptions] = useState<Option[]>([]);
  const [companyOptions, setCompanyOptions] = useState<Option[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState("");

  const loadOptions = useCallback(async () => {
    if (!accessToken) return;
    setLoadingOptions(true);
    setError("");
    try {
      const [vendorData, companyData] = await Promise.all([
        fetchVendorList(accessToken, 1, 200, "display_name", "asc"),
        fetchCompanyCodeList(accessToken, 1, 200, "code", "asc"),
      ]);
      const vendorResults = vendorData.results || [];
      const companyResults = companyData.results || [];
      setVendorOptions(
        vendorResults.map((vendor: any) => ({
          value: vendor.id,
          label: `${vendor.number || ""} - ${vendor.display_name || ""}`,
        }))
      );
      setCompanyOptions(
        companyResults.map((company: any) => ({
          value: company.id,
          label: `${company.code || ""}${company.name ? ` - ${company.name}` : ""}`,
        }))
      );
    } catch (err) {
      console.error("Failed to load report options", err);
      setError("Unable to load vendor or company filters right now.");
    } finally {
      setLoadingOptions(false);
    }
  }, [accessToken]);

    useEffect(() => {
        if (show) {
            loadOptions();
        } else {
            setVendorId("");
            setCompanyCodeId("");
            setStatus("");
            setStartDate("");
            setEndDate("");
            setIncludeClosedLots(false);
            setFormat("csv");
            setError("");
            setVendorOptions([]);
            setCompanyOptions([]);
            setLoadingOptions(false);
        }
    }, [show, loadOptions]);

  const handleDownload = useCallback(async () => {
    if (!accessToken) {
      setError("Missing access token, unable to download the report.");
      return;
    }
    if (isDownloading) return;
    setIsDownloading(true);
    setError("");
    try {
      const payload = await downloadPOTrackerReport(accessToken, {
        vendorId: vendorId ? Number(vendorId) : undefined,
        companyCodeId: companyCodeId ? Number(companyCodeId) : undefined,
        status: status || undefined,
        dateRangeStart: startDate || undefined,
        dateRangeEnd: endDate || undefined,
        includeClosedLots,
        format: format === "xlsx" ? "xlsx" : "csv",
      });
      if (payload) {
        const url = URL.createObjectURL(payload.blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = payload.filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
        onHide();
      }
    } catch (err) {
      console.error("Failed to download PO tracker report", err);
      setError("Unable to generate the report. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  }, [
    accessToken,
    vendorId,
    companyCodeId,
    status,
    startDate,
    endDate,
    includeClosedLots,
    format,
    isDownloading,
    onHide,
  ]);

  return (
    <Modal show={show} onHide={onHide} size="lg" centered>
      <Modal.Header closeButton>
        <Modal.Title>Download PO Tracker Report</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {error && <Alert variant="danger">{error}</Alert>}
        <Form>
          <Row className="g-3">
            <Col md={6}>
              <Form.Group controlId="trackerVendor">
                <Form.Label>Vendor</Form.Label>
                <Form.Select
                  value={vendorId}
                  onChange={(event) => setVendorId(event.target.value)}
                  disabled={loadingOptions && !vendorOptions.length}
                >
                  <option value="">All Vendors</option>
                  {vendorOptions.map((option) => (
                    <option key={`vendor-${option.value}`} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group controlId="trackerCompanyCode">
                <Form.Label>Company Code</Form.Label>
                <Form.Select
                  value={companyCodeId}
                  onChange={(event) => setCompanyCodeId(event.target.value)}
                  disabled={loadingOptions && !companyOptions.length}
                >
                  <option value="">All Companies</option>
                  {companyOptions.map((option) => (
                    <option key={`company-${option.value}`} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group controlId="trackerStatus">
                <Form.Label>Status</Form.Label>
                <Form.Select value={status} onChange={(event) => setStatus(event.target.value)}>
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group controlId="trackerFormat">
                <Form.Label>Export Format</Form.Label>
                <Form.Select value={format} onChange={(event) => setFormat(event.target.value)}>
                  {EXPORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group controlId="trackerDateStart">
                <Form.Label>Date Range Start</Form.Label>
                <Form.Control
                  type="date"
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group controlId="trackerDateEnd">
                <Form.Label>Date Range End</Form.Label>
                <Form.Control
                  type="date"
                  value={endDate}
                  onChange={(event) => setEndDate(event.target.value)}
                />
              </Form.Group>
            </Col>
            <Col>
              <Form.Check
                type="switch"
                id="include-closed-lots"
                label="Include Closed Lots"
                checked={includeClosedLots}
                onChange={(event) => setIncludeClosedLots(event.target.checked)}
              />
            </Col>
          </Row>
        </Form>
        {loadingOptions && (
          <div className="mt-3 text-center text-muted">
            <Spinner animation="border" size="sm" /> <span className="ms-2">Loading filters…</span>
          </div>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="outline-secondary" onClick={onHide} disabled={isDownloading}>
          Cancel
        </Button>
        <Button
          variant="primary"
          onClick={handleDownload}
          disabled={isDownloading || !accessToken}
        >
          {isDownloading ? (
            <>
              <Spinner animation="border" size="sm" /> <span className="ms-2">Generating report…</span>
            </>
          ) : (
            "Download"
          )}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
