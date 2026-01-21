import { useMemo, useState } from "react";
import {
  AMAZON_CTO_IMPORT_FIELDS,
  validateCSVFile,
  validateMappings,
  validateRows,
} from "./validationAmazonCTOImportWizard";

type RawRow = Record<string, string>;
type MappingRecord = Record<string, string>;

const createEmptyMappings = (): MappingRecord => {
  return AMAZON_CTO_IMPORT_FIELDS.reduce((acc, field) => {
    acc[field] = "";
    return acc;
  }, {} as MappingRecord);
};

const parseCSVLine = (line: string): string[] => {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];

    if (inQuotes) {
      if (char === '"') {
        if (line[index + 1] === '"') {
          current += '"';
          index += 1;
        } else {
          inQuotes = false;
        }
        continue;
      }

      current += char;
      continue;
    }

    if (char === '"') {
      inQuotes = true;
      continue;
    }

    if (char === ",") {
      cells.push(current.trim());
      current = "";
      continue;
    }

    current += char;
  }

  cells.push(current.trim());
  return cells;
};

const parseCSVContent = (content: string) => {
  const normalizedContent = content.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const lines = normalizedContent.split("\n").filter((line) => line.trim().length > 0);

  if (!lines.length) {
    return { headers: [] as string[], rows: [] as RawRow[] };
  }

  const parsedRows = lines.map(parseCSVLine);
  const headerRow = parsedRows[0].map((value) => value.trim());
  const dataRows = parsedRows.slice(1);

  const rows = dataRows
    .map((row) => {
      const record: RawRow = {};

      headerRow.forEach((header, index) => {
        record[header] = row[index]?.trim() ?? "";
      });

      return record;
    })
    .filter((record) => Object.values(record).some((value) => value.trim().length > 0));

  return { headers: headerRow, rows };
};

export default function useAmazonCTOImportWizard() {
  const [step, setStep] = useState(1);
  const [file, setFile] = useState<File | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<RawRow[]>([]);
  const [mappings, setMappings] = useState<MappingRecord>(createEmptyMappings);
  const [error, setError] = useState<string | null>(null);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const normalizedRows = useMemo(() => {
    return rawRows.map((row) => {
      const normalized: Record<string, string> = {};

      AMAZON_CTO_IMPORT_FIELDS.forEach((field) => {
        const csvHeader = mappings[field];
        normalized[field] =
          csvHeader && csvHeader !== "Ignore" ? (row[csvHeader] ?? "").trim() : "";
      });

      return normalized;
    });
  }, [mappings, rawRows]);

  const mappingErrors = useMemo(() => {
    if (!headers.length) {
      return [];
    }
    return validateMappings(headers, mappings);
  }, [headers, mappings]);

  const previewRows = useMemo(() => rawRows.slice(0, 10), [rawRows]);
  const rowValidation = useMemo(() => validateRows(normalizedRows), [normalizedRows]);
  const totalRecords = rawRows.length;

  const handleFileUpload = (incomingFile: File | null) => {
    setFile(incomingFile);
    setHeaders([]);
    setRawRows([]);
    setMappings(createEmptyMappings());
    setError(null);
    setSubmissionError(null);
    setStep(1);

    if (!incomingFile) {
      return;
    }

    const validationError = validateCSVFile(incomingFile);
    if (validationError) {
      setError(validationError);
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result;

      if (typeof text !== "string") {
        setError("Unable to read file contents.");
        return;
      }

      const { headers: detectedHeaders, rows } = parseCSVContent(text);

      if (!detectedHeaders.length) {
        setError("CSV file must include a header row.");
        return;
      }

      setHeaders(detectedHeaders);
      setRawRows(rows);
    };

    reader.onerror = () => {
      setError("Failed to read the selected file.");
    };

    reader.readAsText(incomingFile);
  };

  const updateMapping = (field: string, value: string) => {
    setMappings((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const goNext = () => {
    if (step === 1) {
      if (!file || !!error || !headers.length) {
        setError("Please upload a valid CSV before continuing.");
        return;
      }

      setStep(2);
      return;
    }

    if (step === 2) {
      if (mappingErrors.length) {
        return;
      }

      setStep(3);
    }
  };

  const goBack = () => {
    setStep((current) => Math.max(1, current - 1));
  };

  const resetWizard = () => {
    setStep(1);
    setFile(null);
    setHeaders([]);
    setRawRows([]);
    setMappings(createEmptyMappings());
    setError(null);
    setSubmissionError(null);
    setIsSubmitting(false);
  };

  const submitImport = async () => {
    if (!file) {
      setSubmissionError("No file available for import.");
      return false;
    }

    if (mappingErrors.length) {
      setSubmissionError("Please resolve mapping errors before importing.");
      return false;
    }

    if (!normalizedRows.length) {
      setSubmissionError("No records found in the uploaded CSV.");
      return false;
    }

    setIsSubmitting(true);
    setSubmissionError(null);

    try {
      const response = await fetch("/api/amazon-cto/import/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          file_name: file.name,
          mappings,
          rows: normalizedRows,
        }),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => null);
        const message = body?.message ?? "Import failed. Please try again.";
        throw new Error(message);
      }

      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Import failed.";
      setSubmissionError(message);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };



  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    handleFileUpload(file);
  };

  return {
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
  };
}
