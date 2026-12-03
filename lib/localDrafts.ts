import type { BankData, QuotationFormData } from "@/types/quotation";

export const CONTRACT_DRAFT_STORAGE_KEY = "contract-wizard-v2";
export const QUOTATION_DRAFT_STORAGE_KEY = "contatools-quotation-draft-v1";
export const RECENT_ACTIVITY_STORAGE_KEY = "contatools-recent-activity-v1";

export type ToolId =
  | "contratos"
  | "cotizaciones"
  | "devoluciones"
  | "claves-sat"
  | "gastos"
  | "sdi"
  | "contador";

export interface ContractDraftSummary {
  tipoContrato: string;
  parteA: string;
  parteB: string;
  objetoPreview: string;
  currentStep: number;
  totalSteps: number;
  hasGeneratedContract: boolean;
  savedAt: string;
}

export interface QuotationDraft {
  datos: QuotationFormData;
  dataBank: BankData;
  firmaImg: string | null;
  savedAt: string;
  imagesOmitted?: boolean;
}

export interface QuotationDraftSummary {
  empresa: string;
  destinatario: string;
  productosCount: number;
  hasBankData: boolean;
  savedAt: string;
}

export interface RecentToolActivity {
  toolId: ToolId;
  title: string;
  summary: string;
  href: string;
  updatedAt: string;
}

const CONTRACT_TYPE_LABELS: Record<string, string> = {
  venta: "Compraventa",
  arrendamiento: "Arrendamiento",
  servicios: "Prestación de Servicios",
  obra: "Contrato de Obra",
  mandato: "Mandato / Poder",
  personalizado: "Contrato Personalizado",
};

function isQuotaExceeded(err: unknown): boolean {
  return (
    err instanceof DOMException &&
    (err.name === "QuotaExceededError" ||
      err.name === "NS_ERROR_DOM_QUOTA_REACHED" ||
      err.code === 22)
  );
}

/**
 * Lee un resumen del borrador actual del Wizard de Contratos sin alterar su estructura.
 * Devuelve null si no hay borrador o si solo contiene el estado inicial vacío.
 */
export function getContractDraftSummary(): ContractDraftSummary | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(CONTRACT_DRAFT_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as {
      currentStep?: number;
      savedAt?: string;
      generatedContract?: unknown;
      input?: {
        tipoContrato?: string;
        parteA?: { nombre?: string };
        parteB?: { nombre?: string };
        objetoContrato?: string;
        montoTotal?: number;
      };
    };

    const input = parsed?.input;
    if (!input) return null;

    const parteA = (input.parteA?.nombre ?? "").trim();
    const parteB = (input.parteB?.nombre ?? "").trim();
    const objeto = (input.objetoContrato ?? "").trim();
    const currentStep =
      typeof parsed.currentStep === "number" ? parsed.currentStep : 1;
    const hasGeneratedContract = Boolean(parsed.generatedContract);
    const hasMeaningfulData =
      parteA.length > 0 ||
      parteB.length > 0 ||
      objeto.length > 0 ||
      (typeof input.montoTotal === "number" && input.montoTotal > 0) ||
      currentStep > 1 ||
      hasGeneratedContract;

    if (!hasMeaningfulData) return null;

    const tipoKey = input.tipoContrato ?? "servicios";
    return {
      tipoContrato: CONTRACT_TYPE_LABELS[tipoKey] ?? "Contrato",
      parteA,
      parteB,
      objetoPreview:
        objeto.length > 90 ? `${objeto.slice(0, 90).trim()}...` : objeto,
      currentStep,
      totalSteps: 5,
      hasGeneratedContract,
      savedAt: parsed.savedAt ?? new Date().toISOString(),
    };
  } catch (error) {
    console.warn("Error leyendo borrador de contrato:", error);
    return null;
  }
}

export function clearContractDraft(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(CONTRACT_DRAFT_STORAGE_KEY);
  } catch (error) {
    console.warn("Error limpiando borrador de contrato:", error);
  }
}

export function hasQuotationDraftData(
  datos: QuotationFormData,
  dataBank: BankData,
  firmaImg: string | null
): boolean {
  return (
    datos.empresa.trim() !== "" ||
    datos.rfc.trim() !== "" ||
    datos.destinatario.trim() !== "" ||
    datos.destinatarioEmpresa.trim() !== "" ||
    datos.descripcionServicio.trim() !== "" ||
    datos.productos.length > 0 ||
    datos.clausulas.length > 0 ||
    Boolean(datos.logoEmpresa) ||
    Boolean(firmaImg) ||
    dataBank["Nombre del Banco"].trim() !== ""
  );
}

export function loadQuotationDraft(): QuotationDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(QUOTATION_DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as QuotationDraft;
    if (!parsed || !parsed.datos || !parsed.dataBank) return null;
    return parsed;
  } catch (error) {
    console.warn("Error cargando borrador de cotización:", error);
    return null;
  }
}

export function saveQuotationDraft(draft: QuotationDraft): boolean {
  if (typeof window === "undefined") return false;
  try {
    localStorage.setItem(QUOTATION_DRAFT_STORAGE_KEY, JSON.stringify(draft));
    return true;
  } catch (error) {
    if (isQuotaExceeded(error)) {
      const stripped: QuotationDraft = {
        ...draft,
        datos: {
          ...draft.datos,
          logoEmpresa: "",
        },
        firmaImg: null,
        imagesOmitted: true,
      };
      try {
        localStorage.setItem(
          QUOTATION_DRAFT_STORAGE_KEY,
          JSON.stringify(stripped)
        );
        return true;
      } catch (innerError) {
        console.warn("Error guardando borrador de cotización:", innerError);
        return false;
      }
    }
    console.warn("Error guardando borrador de cotización:", error);
    return false;
  }
}

export function getQuotationDraftSummary(): QuotationDraftSummary | null {
  const draft = loadQuotationDraft();
  if (!draft) return null;
  if (!hasQuotationDraftData(draft.datos, draft.dataBank, draft.firmaImg)) {
    return null;
  }

  return {
    empresa: draft.datos.empresa.trim(),
    destinatario:
      draft.datos.destinatarioEmpresa.trim() || draft.datos.destinatario.trim(),
    productosCount: draft.datos.productos.length,
    hasBankData: Boolean(
      draft.datos.bank && draft.dataBank["Nombre del Banco"].trim()
    ),
    savedAt: draft.savedAt,
  };
}

export function clearQuotationDraft(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(QUOTATION_DRAFT_STORAGE_KEY);
  } catch (error) {
    console.warn("Error limpiando borrador de cotización:", error);
  }
}

export function getRecentToolActivities(): RecentToolActivity[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(RECENT_ACTIVITY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is RecentToolActivity =>
        Boolean(item) &&
        typeof item.toolId === "string" &&
        typeof item.title === "string" &&
        typeof item.summary === "string" &&
        typeof item.href === "string" &&
        typeof item.updatedAt === "string"
    );
  } catch (error) {
    console.warn("Error leyendo actividad reciente:", error);
    return [];
  }
}

/**
 * Registra o actualiza la actividad más reciente de una herramienta en localStorage.
 * Mantiene una sola entrada por herramienta (la más reciente primero), máximo 8 entradas.
 */
export function recordToolActivity(
  activity: Omit<RecentToolActivity, "updatedAt">
): void {
  if (typeof window === "undefined") return;
  try {
    const existing = getRecentToolActivities().filter(
      (item) => item.toolId !== activity.toolId
    );
    const next: RecentToolActivity[] = [
      {
        ...activity,
        updatedAt: new Date().toISOString(),
      },
      ...existing,
    ].slice(0, 8);

    localStorage.setItem(RECENT_ACTIVITY_STORAGE_KEY, JSON.stringify(next));
  } catch (error) {
    console.warn("Error guardando actividad reciente:", error);
  }
}

export function clearRecentToolActivities(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(RECENT_ACTIVITY_STORAGE_KEY);
  } catch (error) {
    console.warn("Error limpiando actividad reciente:", error);
  }
}

export function formatRelativeDateEs(isoDate: string): string {
  const timestamp = Date.parse(isoDate);
  if (Number.isNaN(timestamp)) return "Reciente";

  const diffMs = Date.now() - timestamp;
  const diffMin = Math.floor(diffMs / 60000);

  if (diffMin < 1) return "Hace un momento";
  if (diffMin < 60) return `Hace ${diffMin} min`;

  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) {
    return diffHours === 1 ? "Hace 1 hora" : `Hace ${diffHours} horas`;
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return "Ayer";
  if (diffDays < 7) return `Hace ${diffDays} días`;

  return new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    month: "short",
  }).format(new Date(timestamp));
}
