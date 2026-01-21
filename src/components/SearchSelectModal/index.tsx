// purchase-order-bootstrap-ui/src/components/SearchSelectModal/index.tsx

"use client";

import React from "react";
import { Modal, Button } from "react-bootstrap";
import { useSearchSelectModal } from "@/hooks/useSearchSelectModal";
import { SearchSelectModalBody } from "./SearchSelectModalBody";
import type { SearchSelectModalProps } from "@/types";

export default function SearchSelectModal({ show, title, fetchPage, onSelect, onHide, extraParams }: SearchSelectModalProps) {
    const { query, setQuery, rows, loading, scrollRef } = useSearchSelectModal(fetchPage, show, extraParams);

    // console.log(show)

    return (
        <Modal show={show} onHide={onHide} centered>
            <Modal.Header closeButton>
                <Modal.Title>{title}</Modal.Title>
            </Modal.Header>

            <Modal.Body>
                <SearchSelectModalBody
                    query={query}
                    setQuery={setQuery}
                    rows={rows}
                    loading={loading}
                    scrollRef={scrollRef}
                    onSelect={onSelect}
                    onHide={onHide}
                />
            </Modal.Body>

            <Modal.Footer>
                <Button
                    variant="secondary"
                    onClick={() => {
                        onSelect({ value: "", label: "" });
                        onHide();
                    }}
                >
                    Clear
                </Button>
                <Button variant="primary" onClick={onHide}>
                    Close
                </Button>
            </Modal.Footer>
        </Modal>
    );
}
