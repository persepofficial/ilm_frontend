"use client";
import { Alert, Button, Col, Form, Modal, Row, Spinner, Table } from "react-bootstrap";
import useAmazonCTOImportWizard from "./useAmazonCTOImportWizard";

type AmazonCTOImportWizardProps = {
  show: boolean;
  onHide: () => void;
};

const STEP_TITLES = ["Upload Files", "Map Columns", "Review & Import"];

const FIELD_LABELS: Record<string, string> = {
  SKU: "SKU",
  Quantity: "Quantity",
  UnitCost: "Unit Cost",
  Date: "Date",
  Vendor: "Vendor",
};

const formatFileSize = (size: number) => {
  if (size >= 1024 * 1024) {
    return `${(size / (1024 * 1024)).toFixed(2)} MB`;
  }

  if (size >= 1024) {
    return `${(size / 1024).toFixed(2)} KB`;
  }

  return `${size} bytes`;
};

export default function AmazonCTOImportWizard({ show, onHide }: AmazonCTOImportWizardProps) {
  const {
    step,
    file,
    error,
    handleFileChange,
    headers,
    mappings,
    previewRows,
    isSubmitting,
    goNext,
    goBack,
    resetWizard,
    handleFileUpload,
    updateMapping,
    submitImport,
    mappingErrors,
    rowValidation,
    totalRecords,
    submissionError,
  } = useAmazonCTOImportWizard();

  const handleClose = () => {
    resetWizard();
    onHide();
  };

  const handleImport = async () => {
    const success = await submitImport();
    if (success) {
      handleClose();
    }
  };

  const isStepOneReady = !!file && !!headers.length && !error;
  const stepTitle = STEP_TITLES[step - 1] ?? STEP_TITLES[0];

  return (

    <Modal
      show={show}
      onHide={handleClose}
      size="lg"
      backdrop="static"
      scrollable
      centered>
      <Modal.Header closeButton>
        <Modal.Title>Import Wizard</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <div className="d-flex align-items-end mb-5">
          <div className="me-3 text-uppercase text-muted small">Step {step} of 3</div>
          <h5 className="mb-0">{stepTitle}</h5>
        </div>

        {step === 1 && (
          <>
            <Form.Group controlId="amazon-cto-upload">
              <Form.Label className="fw-semibold">Amazon Fullfilment Report</Form.Label>
              <Form.Control
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileChange}
                disabled={isSubmitting}
              />
              
              {file && (
                <div className="text-muted small mt-2">
                  {file.name} · {formatFileSize(file.size)}
                </div>
              )}
            </Form.Group>

            {error && (
              <Alert variant="danger" className="mt-3">
                {error}
              </Alert>
            )}


            <Form.Label className="fw-semibold mt-5">Amazon Marketing Spend</Form.Label>
            <Form.Control
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileChange}
              disabled={isSubmitting}
            />
          </>
        )}

        {step === 2 && (
          <>
            <p className="text-muted small mb-4">
              Match each required internal field to a column from the uploaded CSV. Required fields must be mapped before continuing.
            </p>

            {Object.keys(mappings).map((field) => (
              <Form.Group controlId={`mapping-${field}`} className="mb-3" key={field}>
                <Form.Label className="fw-semibold">{FIELD_LABELS[field] ?? field}</Form.Label>
                <Form.Select
                  value={mappings[field]}
                  onChange={(event) => updateMapping(field, event.target.value)}
                  disabled={isSubmitting}
                >
                  <option value="">Select column</option>
                  <option value="Ignore">Ignore</option>
                  {headers.map((header) => (
                    <option key={header} value={header}>
                      {header}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            ))}

            {mappingErrors.length > 0 && (
              <Alert variant="danger">
                <ul className="mb-0 ps-3">
                  {mappingErrors.map((validationMessage) => (
                    <li key={validationMessage}>{validationMessage}</li>
                  ))}
                </ul>
              </Alert>
            )}
          </>
        )}

        {step === 3 && (
          <>
            <Row className="mb-3 g-3">
              <Col md={4}>
                <div className="small text-muted">Records detected</div>
                <div className="fw-semibold">{totalRecords}</div>
              </Col>
              <Col md={4}>
                <div className="small text-muted">Valid records</div>
                <div className="fw-semibold">{rowValidation.valid}</div>
              </Col>
              <Col md={4}>
                <div className="small text-muted">Records with warnings</div>
                <div className="fw-semibold">{rowValidation.warnings}</div>
              </Col>
            </Row>

            {submissionError && (
              <Alert variant="danger" className="mt-2">
                {submissionError}
              </Alert>
            )}

            <div className="mb-3 small text-muted">Preview of the first 10 parsed rows</div>

            {previewRows.length ? (
              <div className="table-responsive" style={{ maxHeight: 300 }}>
                <Table bordered hover size="sm">
                  <thead>
                    <tr>
                      {headers.map((header) => (
                        <th key={header}>{header}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {previewRows.map((row, rowIndex) => (
                      <tr key={rowIndex}>
                        {headers.map((header) => (
                          <td key={`${rowIndex}-${header}`}>{row[header]}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            ) : (
              <div className="text-muted">No data available for preview.</div>
            )}
          </>
        )}
      </Modal.Body>

      <Modal.Footer>
        {step > 1 && (
          <Button variant="outline-secondary" onClick={goBack} disabled={isSubmitting}>
            Back
          </Button>
        )}
        <Button variant="secondary" onClick={handleClose} disabled={isSubmitting}>
          Cancel
        </Button>
        {step < 3 ? (
          <Button
            variant="primary"
            onClick={goNext}
            disabled={isSubmitting || (step === 1 ? !isStepOneReady : mappingErrors.length > 0)}
          >
            Next
          </Button>
        ) : (
          <Button variant="primary" onClick={handleImport} disabled={isSubmitting || totalRecords === 0}>
            {isSubmitting && <Spinner animation="border" size="sm" className="me-2" />}
            Import
          </Button>
        )}
      </Modal.Footer>
    </Modal>
  );
}
