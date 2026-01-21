// purchase-order-bootstrap-ui/src/components/DashboardPage/StackedBarPurchaseOrdersChart.tsx
"use client";

import {
    Chart as ChartJS,
    BarElement,
    CategoryScale,
    LinearScale,
    Tooltip,
    Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { apiFetch } from "@/lib/api";

ChartJS.register(
    BarElement,
    CategoryScale,
    LinearScale,
    Tooltip,
    Legend
);

export default function StackedBarPurchaseOrdersChart() {
    const [data, setData] = useState<any>(null);
    const { data: session } = useSession();

    useEffect(() => {
        if (!session?.accessToken) return;

        let isSubscribed = true;

        apiFetch(
            "/charts/stacked-bar-purchase-order-chart/",
            session.accessToken
        )
            .then((response) => {
                if (!isSubscribed || !response) return;
                setData(response);
            })
            .catch(console.error);

        return () => {
            isSubscribed = false;
        };
    }, [session?.accessToken]);

    if (!data) return <div>Loading chart…</div>;

    return (
        <Bar
            data={data}
            options={{
                responsive: true,
                plugins: {
                    title: {
                        display: true,
                        text: "Freight & Tariff by Month",
                    },
                },
                scales: {
                    x: { stacked: true },
                    y: { stacked: true },
                },
            }}
        />
    );
}
