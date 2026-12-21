import type { IconType } from "react-icons";
import {
  FaCalculator,
  FaCoins,
  FaFileContract,
  FaFileInvoiceDollar,
  FaReceipt,
  FaSearch,
  FaUndo,
} from "react-icons/fa";
import type { ToolId } from "@/lib/localDrafts";

export type ToolCategory = "all" | "documentos" | "fiscal" | "operacion";

export interface DashboardToolItem {
  id: ToolId;
  title: string;
  shortLabel: string;
  description: string;
  href: string;
  category: Exclude<ToolCategory, "all">;
  categoryLabel: string;
  icon: IconType;
  iconBgClass: string;
  badges: string[];
  actionLabel: string;
}

export const TOOL_CATEGORIES: { id: ToolCategory; label: string }[] = [
  { id: "all", label: "Todas" },
  { id: "documentos", label: "Documentos e IA" },
  { id: "fiscal", label: "Fiscal y Nómina" },
  { id: "operacion", label: "Operación diaria" },
];

export const DASHBOARD_TOOLS: DashboardToolItem[] = [
  {
    id: "contratos",
    title: "Generador de Contratos con IA",
    shortLabel: "Contratos",
    description:
      "Redacta contratos legales en México (compraventa, arrendamiento, servicios, obra o mandato) con wizard de 5 pasos, chat de ajuste y PDF.",
    href: "/generador_contratos",
    category: "documentos",
    categoryLabel: "Documentos e IA",
    icon: FaFileContract,
    iconBgClass: "from-cyan-600 to-teal-600",
    badges: ["Asistido con IA", "Exporta PDF", "Autoguardado"],
    actionLabel: "Ir a contratos",
  },
  {
    id: "cotizaciones",
    title: "Generador de Cotizaciones",
    shortLabel: "Cotizaciones",
    description:
      "Crea cotizaciones profesionales con productos asistidos por IA, impuestos por línea, datos bancarios, firma digital y vista previa en vivo.",
    href: "/quotation",
    category: "documentos",
    categoryLabel: "Documentos e IA",
    icon: FaFileInvoiceDollar,
    iconBgClass: "from-teal-600 to-emerald-600",
    badges: ["Asistido con IA", "Exporta PDF", "Autoguardado"],
    actionLabel: "Crear cotización",
  },
  {
    id: "devoluciones",
    title: "Cálculo de Devolución (Payback)",
    shortLabel: "Cálculo de devolución",
    description:
      "Calcula montos a devolver aplicando porcentajes de comisión, opción antes o después de IVA, descuentos y exportación de tabla a PDF.",
    href: "/paybackInformation",
    category: "documentos",
    categoryLabel: "Documentos e IA",
    icon: FaUndo,
    iconBgClass: "from-sky-600 to-cyan-600",
    badges: ["IVA y comisiones", "Exporta PDF"],
    actionLabel: "Calcular devolución",
  },
  {
    id: "claves-sat",
    title: "Buscador de Claves SAT",
    shortLabel: "Claves SAT",
    description:
      "Encuentra rápidamente claves del catálogo oficial c_ClaveProdServ mediante búsqueda difusa por producto, servicio o palabras similares.",
    href: "/generador_conceptos",
    category: "fiscal",
    categoryLabel: "Fiscal y Nómina",
    icon: FaSearch,
    iconBgClass: "from-indigo-600 to-blue-600",
    badges: ["Catálogo SAT", "Búsqueda rápida"],
    actionLabel: "Buscar claves",
  },
  {
    id: "gastos",
    title: "Obtención de Gastos (PDF SAT)",
    shortLabel: "Gastos SAT",
    description:
      "Sube un archivo PDF descargado del portal del SAT para extraer automáticamente RFCs, montos individuales, total y generar un resumen PDF.",
    href: "/getCosts",
    category: "fiscal",
    categoryLabel: "Fiscal y Nómina",
    icon: FaReceipt,
    iconBgClass: "from-amber-600 to-orange-600",
    badges: ["Sube PDF del SAT", "Exporta PDF"],
    actionLabel: "Procesar PDF",
  },
  {
    id: "sdi",
    title: "Calculadora de SDI",
    shortLabel: "Calculadora SDI",
    description:
      "Calcula el Salario Diario Integrado según salario mensual, días de vacaciones y aguinaldo, con tabla de referencia IMSS/LFT incluida.",
    href: "/sdiCalculator",
    category: "fiscal",
    categoryLabel: "Fiscal y Nómina",
    icon: FaCalculator,
    iconBgClass: "from-violet-600 to-purple-600",
    badges: ["Nómina MX", "Tabla de referencia"],
    actionLabel: "Calcular SDI",
  },
  {
    id: "contador",
    title: "Contador de Dinero",
    shortLabel: "Contador",
    description:
      "Realiza el arqueo de efectivo por denominación de billetes ($1,000 a $20 MXN) con sumatoria automática por denominación y total general.",
    href: "/counterMoney",
    category: "operacion",
    categoryLabel: "Operación diaria",
    icon: FaCoins,
    iconBgClass: "from-emerald-600 to-green-600",
    badges: ["Arqueo de caja", "Cálculo inmediato"],
    actionLabel: "Contar efectivo",
  },
];

export const TOOL_BY_ID: Record<ToolId, DashboardToolItem> =
  DASHBOARD_TOOLS.reduce(
    (acc, tool) => {
      acc[tool.id] = tool;
      return acc;
    },
    {} as Record<ToolId, DashboardToolItem>
  );

export interface WorkflowShortcut {
  id: string;
  title: string;
  description: string;
  steps: { label: string; href: string }[];
}

export const WORKFLOW_SHORTCUTS: WorkflowShortcut[] = [
  {
    id: "facturar-cotizar",
    title: "Cotizar y formalizar servicio",
    description: "Prepara la propuesta comercial y ciérrala con respaldo legal.",
    steps: [
      { label: "1. Claves SAT", href: "/generador_conceptos" },
      { label: "2. Cotización", href: "/quotation" },
      { label: "3. Contrato IA", href: "/generador_contratos" },
    ],
  },
  {
    id: "cierre-gastos",
    title: "Revisión de gastos y devoluciones",
    description: "Extrae montos del SAT y calcula retornos o comisiones.",
    steps: [
      { label: "1. Extraer PDF SAT", href: "/getCosts" },
      { label: "2. Calcular Payback", href: "/paybackInformation" },
    ],
  },
  {
    id: "nomina-caja",
    title: "Nómina y control de efectivo",
    description: "Consultas rápidas para operación administrativa diaria.",
    steps: [
      { label: "Calcular SDI", href: "/sdiCalculator" },
      { label: "Arqueo de caja", href: "/counterMoney" },
    ],
  },
];
