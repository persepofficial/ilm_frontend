// purchase-order-bootstrap-ui/src/features/purcse_order/PurchaseOrderDetailPage/TabsSection.tsx
"use client";

import React from "react";
import { Card, Tabs, Tab } from "react-bootstrap";
import { TableColumn } from "react-data-table-component";
import { TabsSectionPurchaseOrderLots } from "./TabsSectionPurchaseOrderLots";
import { TabsSectionTransactions } from "./TabsSectionTransactions";
import { TabsSectionItemLedgerEntries } from "./TabsSectionItemLedgerEntries";
import { TabsSectionItemDocuments } from "./TabsSectionItemDocuments";

type TabsSectionProps = {
  activeTab: string;
  onSelectTab: (key: string | null) => void;
  purchaseOrder: any;
  lotColumns: TableColumn<any>[];
  transactionColumns: TableColumn<any>[];
  itemLedgerColumns: TableColumn<any>[];
  itemLedgerEntries: any[];
  itemLedgerLoading: boolean;
  onCreatePurchaseOrderLot: () => void;
  onAddTransaction: () => void;
  onRecordActivity: () => void;
  vendorActionsDisabled: boolean;
};

export function TabsSection({
  activeTab,
  onSelectTab,
  purchaseOrder,
  lotColumns,
  transactionColumns,
  itemLedgerColumns,
  itemLedgerEntries,
  itemLedgerLoading,
  onCreatePurchaseOrderLot,
  onAddTransaction,
  onRecordActivity,
  vendorActionsDisabled,
}: TabsSectionProps) {
  return (
    <Card className="shadow-sm mb-5">
      <Card.Body>
        <Tabs
          id="purchase-order-tabs"
          activeKey={activeTab}
          onSelect={onSelectTab}
          className="mb-3"
          justify
        >
          <Tab eventKey="details" title="PURCHASE ORDER LOTS">
            <TabsSectionPurchaseOrderLots
              purchaseOrder={purchaseOrder}
              lotColumns={lotColumns}
              onCreatePurchaseOrderLot={onCreatePurchaseOrderLot}
              vendorActionsDisabled={vendorActionsDisabled}
            />
          </Tab>

          <Tab eventKey="transactions" title="TRANSACTIONS">
            <TabsSectionTransactions
              purchaseOrder={purchaseOrder}
              transactionColumns={transactionColumns}
              onAddTransaction={onAddTransaction}
            />
          </Tab>

          <Tab eventKey="transfers" title="PURCHASE RECEIPTS / NORS /TRANSFERS">
            <TabsSectionItemLedgerEntries
              purchaseOrder={purchaseOrder}
              itemLedgerEntries={itemLedgerEntries}
              itemLedgerColumns={itemLedgerColumns}
              itemLedgerLoading={itemLedgerLoading}
              onRecordActivity={onRecordActivity}
              vendorActionsDisabled={vendorActionsDisabled}
            />
          </Tab>

          <Tab eventKey="documents" title="DOCUMENTS">
            <TabsSectionItemDocuments />
          </Tab>
        </Tabs>
      </Card.Body>
    </Card>
  );
}
