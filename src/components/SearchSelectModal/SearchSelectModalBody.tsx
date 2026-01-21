"use client";

import React from "react";
import { Form, Button, Spinner } from "react-bootstrap";
import type { SearchSelectModalOption } from "@/types";

export function SearchSelectModalBody({
  query,
  setQuery,
  rows,
  loading,
  scrollRef,
  onSelect,
  onHide,
}: {
  query: string;
  setQuery: (v: string) => void;
  rows: SearchSelectModalOption[];
  loading: boolean;
  scrollRef: React.RefObject<HTMLDivElement>;
  onSelect: (opt: SearchSelectModalOption) => void;
  onHide: () => void;
}) {
  return (
    <>
      <Form.Control
        placeholder="Type to search..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="mb-2"
      />

      <div
        ref={scrollRef}
        style={{
          maxHeight: "350px",
          overflowY: "auto",
          border: "1px solid var(--bs-border-color)",
          borderRadius: 6,
          padding: "4px",
        }}
      >
        {rows.map((opt) => (
          <Button
            key={opt.value}
            variant="light"
            className="w-100 text-start mb-1"
            onClick={() => {
              onSelect(opt);
              onHide();
            }}
          >
            {opt.label}
          </Button>
        ))}

        {loading && (
          <div className="text-center py-2">
            <Spinner animation="border" size="sm" />
          </div>
        )}

        {!loading && rows.length === 0 && (
          <div className="text-center text-muted py-2">No results</div>
        )}
      </div>
    </>
  );
}
