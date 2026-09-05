import type { Metadata } from "next";
import { HealthDashboard } from "@/components/HealthDashboard";

export const metadata: Metadata = {
  title: "System Health | Miscridle",
  description: "Current operational status of Miscridle and its supporting services.",
  alternates: { canonical: "/health" },
};

export default function HealthPage() {
  return <HealthDashboard />;
}
