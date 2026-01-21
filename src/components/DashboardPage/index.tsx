// purchase-order-bootstrap-ui/src/components/DashboardPage/index.tsx
import Tab from "react-bootstrap/Tab";
import Tabs from "react-bootstrap/Tabs";
import StackedBarPurchaseOrdersChart from "./StackedBarPurchaseOrdersChart";

export default function DashboardPage() {
    return (
        <Tabs defaultActiveKey="purchase_orders" className="mb-3">
            <Tab eventKey="purchase_orders" title="Purchase Orders">
                <StackedBarPurchaseOrdersChart/>
            </Tab>

            <Tab eventKey="purchase_order_lots" title="Purchase Order Lots">
                Coming soon…
            </Tab>

            <Tab eventKey="transactions" title="Transactions">
                Coming soon…
            </Tab>
        </Tabs>
    );
}