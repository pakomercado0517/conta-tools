import type { Metadata } from "next";
import DashboardClient from "@/components/dashboard/DashboardClient";

export const metadata: Metadata = {
  title: "Dashboard - ContaTools",
  description:
    "Centro de herramientas de ContaTools. Retoma tus borradores locales y accede rápidamente a todas las utilidades contables.",
  keywords: [
    "dashboard",
    "panel de control",
    "herramientas contables",
    "gestión financiera",
  ],
  robots: {
    index: false,
    follow: false,
  },
};

/**
 * Página del Dashboard principal de ContaTools
 * Combina acceso rápido a herramientas y recuperación de borradores/actividad local
 */
export default async function DashboardPage() {
  return <DashboardClient />;
}
