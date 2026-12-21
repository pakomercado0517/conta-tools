"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  FaArrowRight,
  FaClock,
  FaFileContract,
  FaFileInvoiceDollar,
  FaHistory,
  FaLayerGroup,
  FaPlus,
  FaSearch,
  FaTrashAlt,
  FaUserCog,
} from "react-icons/fa";
import { useAuth } from "@/components/AuthProvider";
import {
  clearContractDraft,
  clearQuotationDraft,
  clearRecentToolActivities,
  formatRelativeDateEs,
  getContractDraftSummary,
  getQuotationDraftSummary,
  getRecentToolActivities,
  type ContractDraftSummary,
  type QuotationDraftSummary,
  type RecentToolActivity,
} from "@/lib/localDrafts";
import {
  DASHBOARD_TOOLS,
  TOOL_BY_ID,
  TOOL_CATEGORIES,
  WORKFLOW_SHORTCUTS,
  type ToolCategory,
} from "./toolsCatalog";

function getGreetingByHour(date = new Date()): string {
  const hour = date.getHours();
  // 06:00–11:59
  if (hour >= 6 && hour < 12) return "Buenos días";
  // 12:00–18:59
  if (hour >= 12 && hour < 19) return "Buenas tardes";
  // 19:00–05:59
  return "Buenas noches";
}

function getFormattedTodayEs(): string {
  return new Intl.DateTimeFormat("es-MX", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());
}

export default function DashboardClient() {
  const { user, loading: authLoading } = useAuth();
  const [hydrated, setHydrated] = useState(false);
  const [contractDraft, setContractDraft] =
    useState<ContractDraftSummary | null>(null);
  const [quotationDraft, setQuotationDraft] =
    useState<QuotationDraftSummary | null>(null);
  const [recentActivities, setRecentActivities] = useState<
    RecentToolActivity[]
  >([]);
  const [selectedCategory, setSelectedCategory] =
    useState<ToolCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [greeting, setGreeting] = useState("Bienvenido");
  const [todayLabel, setTodayLabel] = useState("");

  useEffect(() => {
    const syncGreeting = () => {
      setGreeting(getGreetingByHour());
    };

    syncGreeting();
    setTodayLabel(getFormattedTodayEs());
    setContractDraft(getContractDraftSummary());
    setQuotationDraft(getQuotationDraftSummary());
    setRecentActivities(getRecentToolActivities());
    setHydrated(true);

    const greetingIntervalId = window.setInterval(syncGreeting, 60_000);
    return () => window.clearInterval(greetingIntervalId);
  }, []);

  const displayName = useMemo(() => {
    if (!user) return "";
    const metaName =
      (user.user_metadata?.full_name as string | undefined) ||
      (user.user_metadata?.name as string | undefined);
    if (metaName && metaName.trim()) return metaName.trim();
    return user.email?.split("@")[0] ?? "Contador";
  }, [user]);

  const filteredTools = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return DASHBOARD_TOOLS.filter((tool) => {
      const matchesCategory =
        selectedCategory === "all" || tool.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!query) return true;

      return (
        tool.title.toLowerCase().includes(query) ||
        tool.description.toLowerCase().includes(query) ||
        tool.categoryLabel.toLowerCase().includes(query) ||
        tool.badges.some((badge) => badge.toLowerCase().includes(query))
      );
    });
  }, [searchQuery, selectedCategory]);

  const categoryCounts = useMemo(() => {
    return {
      all: DASHBOARD_TOOLS.length,
      documentos: DASHBOARD_TOOLS.filter((t) => t.category === "documentos")
        .length,
      fiscal: DASHBOARD_TOOLS.filter((t) => t.category === "fiscal").length,
      operacion: DASHBOARD_TOOLS.filter((t) => t.category === "operacion")
        .length,
    };
  }, []);

  const hasActiveDrafts = Boolean(contractDraft || quotationDraft);
  const hasAnyWorkspaceState = hasActiveDrafts || recentActivities.length > 0;

  const handleDiscardContractDraft = () => {
    clearContractDraft();
    setContractDraft(null);
  };

  const handleDiscardQuotationDraft = () => {
    clearQuotationDraft();
    setQuotationDraft(null);
  };

  const handleClearRecentActivities = () => {
    clearRecentToolActivities();
    setRecentActivities([]);
  };

  return (
    <main className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Encabezado de bienvenida */}
        <section className="relative overflow-hidden rounded-2xl border border-cyan-200/70 bg-gradient-to-r from-slate-800 via-slate-900 to-teal-900 p-6 text-white shadow-lg dark:border-cyan-900/60 sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-cyan-200">
                {todayLabel && (
                  <span className="rounded-full bg-white/10 px-3 py-1 capitalize">
                    {todayLabel}
                  </span>
                )}
                <span className="rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1">
                  Borradores guardados localmente en este navegador
                </span>
              </div>

              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                {greeting}
                {!authLoading && displayName ? `, ${displayName}` : ""}
              </h1>

              <p className="max-w-2xl text-sm text-slate-300 sm:text-base">
                {user?.email ? (
                  <>
                    Sesión activa como{" "}
                    <span className="font-medium text-white">{user.email}</span>
                    . Retoma tus documentos en progreso o abre cualquiera de tus
                    herramientas contables.
                  </>
                ) : (
                  "Retoma tus documentos en progreso o abre cualquiera de tus herramientas contables desde un solo lugar."
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/generador_contratos"
                className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-400"
              >
                <FaPlus className="h-3.5 w-3.5" />
                Nuevo contrato
              </Link>
              <Link
                href="/quotation"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/20"
              >
                <FaFileInvoiceDollar className="h-3.5 w-3.5" />
                Nueva cotización
              </Link>
              <Link
                href="/profile/edit"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-3.5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
              >
                <FaUserCog className="h-4 w-4" />
                Mi perfil
              </Link>
            </div>
          </div>
        </section>

        {/* Bloque 1: Continuar donde lo dejaste (Borradores + Actividad reciente) */}
        <section aria-labelledby="continuar-heading" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2
                id="continuar-heading"
                className="flex items-center gap-2 text-xl font-bold text-gray-900 dark:text-white"
              >
                <FaClock className="h-5 w-5 text-teal-600 dark:text-teal-400" />
                Continuar donde lo dejaste
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Tus borradores y últimas operaciones guardadas en este equipo.
              </p>
            </div>
          </div>

          {!hydrated ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="h-36 animate-pulse rounded-xl border border-gray-200 bg-white/80 dark:border-gray-700 dark:bg-gray-800/70" />
              <div className="h-36 animate-pulse rounded-xl border border-gray-200 bg-white/80 dark:border-gray-700 dark:bg-gray-800/70" />
            </div>
          ) : !hasAnyWorkspaceState ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white/80 p-6 dark:border-gray-700 dark:bg-gray-800/50">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div className="space-y-1">
                  <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                    Aún no hay borradores ni actividad reciente en este navegador
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Cuando inicies un contrato, armes una cotización o uses
                    cualquier calculadora, aparecerá aquí para que lo retomes al
                    instante.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href="/generador_conceptos"
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                  >
                    <FaSearch className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400" />
                    Buscar claves SAT
                  </Link>
                  <Link
                    href="/quotation"
                    className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-700"
                  >
                    <FaFileInvoiceDollar className="h-3.5 w-3.5" />
                    Empezar cotización
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* Columna de borradores de documentos */}
              {hasActiveDrafts && (
                <div
                  className={`grid grid-cols-1 gap-4 ${
                    recentActivities.length > 0
                      ? "lg:col-span-7"
                      : "md:grid-cols-2 lg:col-span-12"
                  }`}
                >
                  {contractDraft && (
                    <article className="flex flex-col justify-between rounded-2xl border border-cyan-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md dark:border-cyan-900/60 dark:bg-gray-800">
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-600 to-teal-600 text-white shadow-sm">
                              <FaFileContract className="h-5 w-5" />
                            </div>
                            <div>
                              <span className="inline-flex items-center rounded-full bg-cyan-50 px-2.5 py-0.5 text-xs font-semibold text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-300">
                                Borrador de contrato
                              </span>
                              <h3 className="mt-1 text-base font-bold text-gray-900 dark:text-white">
                                {contractDraft.tipoContrato}
                              </h3>
                            </div>
                          </div>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {formatRelativeDateEs(contractDraft.savedAt)}
                          </span>
                        </div>

                        <div className="mt-4 space-y-2 text-sm text-gray-600 dark:text-gray-300">
                          {(contractDraft.parteA || contractDraft.parteB) && (
                            <p className="truncate">
                              <span className="font-medium text-gray-800 dark:text-gray-200">
                                Partes:{" "}
                              </span>
                              {contractDraft.parteA || "Sin definir"} →{" "}
                              {contractDraft.parteB || "Sin definir"}
                            </p>
                          )}
                          {contractDraft.objetoPreview && (
                            <p className="line-clamp-2 text-xs text-gray-500 dark:text-gray-400">
                              {contractDraft.objetoPreview}
                            </p>
                          )}
                        </div>

                        <div className="mt-4">
                          <div className="mb-1 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                            <span>
                              {contractDraft.hasGeneratedContract
                                ? "Contrato generado con IA"
                                : `Paso ${contractDraft.currentStep} de ${contractDraft.totalSteps}`}
                            </span>
                            <span>
                              {contractDraft.hasGeneratedContract
                                ? "100%"
                                : `${Math.round(
                                    (contractDraft.currentStep /
                                      contractDraft.totalSteps) *
                                      100
                                  )}%`}
                            </span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                            <div
                              className="h-1.5 rounded-full bg-gradient-to-r from-cyan-600 to-teal-500 transition-all"
                              style={{
                                width: contractDraft.hasGeneratedContract
                                  ? "100%"
                                  : `${Math.round(
                                      (contractDraft.currentStep /
                                        contractDraft.totalSteps) *
                                        100
                                    )}%`,
                              }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="mt-5 flex items-center justify-between gap-2 border-t border-gray-100 pt-3 dark:border-gray-700">
                        <button
                          type="button"
                          onClick={handleDiscardContractDraft}
                          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-gray-400 dark:hover:bg-red-900/20 dark:hover:text-red-400"
                        >
                          <FaTrashAlt className="h-3 w-3" />
                          Descartar
                        </button>
                        <Link
                          href="/generador_contratos"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-cyan-700"
                        >
                          Continuar borrador
                          <FaArrowRight className="h-3 w-3" />
                        </Link>
                      </div>
                    </article>
                  )}

                  {quotationDraft && (
                    <article className="flex flex-col justify-between rounded-2xl border border-teal-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md dark:border-teal-900/60 dark:bg-gray-800">
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-emerald-600 text-white shadow-sm">
                              <FaFileInvoiceDollar className="h-5 w-5" />
                            </div>
                            <div>
                              <span className="inline-flex items-center rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-700 dark:bg-teal-900/40 dark:text-teal-300">
                                Borrador de cotización
                              </span>
                              <h3 className="mt-1 text-base font-bold text-gray-900 dark:text-white">
                                {quotationDraft.destinatario ||
                                  quotationDraft.empresa ||
                                  "Cotización en curso"}
                              </h3>
                            </div>
                          </div>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {formatRelativeDateEs(quotationDraft.savedAt)}
                          </span>
                        </div>

                        <div className="mt-4 space-y-1.5 text-sm text-gray-600 dark:text-gray-300">
                          {quotationDraft.empresa && (
                            <p className="truncate">
                              <span className="font-medium text-gray-800 dark:text-gray-200">
                                Emisor:{" "}
                              </span>
                              {quotationDraft.empresa}
                            </p>
                          )}
                          <div className="flex flex-wrap gap-2 pt-1 text-xs">
                            <span className="rounded-md bg-gray-100 px-2 py-1 font-medium text-gray-700 dark:bg-gray-700 dark:text-gray-200">
                              {quotationDraft.productosCount}{" "}
                              {quotationDraft.productosCount === 1
                                ? "concepto"
                                : "conceptos"}
                            </span>
                            {quotationDraft.hasBankData && (
                              <span className="rounded-md bg-emerald-50 px-2 py-1 font-medium text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
                                Incluye datos bancarios
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="mt-5 flex items-center justify-between gap-2 border-t border-gray-100 pt-3 dark:border-gray-700">
                        <button
                          type="button"
                          onClick={handleDiscardQuotationDraft}
                          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-gray-400 dark:hover:bg-red-900/20 dark:hover:text-red-400"
                        >
                          <FaTrashAlt className="h-3 w-3" />
                          Descartar
                        </button>
                        <Link
                          href="/quotation"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-teal-700"
                        >
                          Continuar cotización
                          <FaArrowRight className="h-3 w-3" />
                        </Link>
                      </div>
                    </article>
                  )}
                </div>
              )}

              {/* Columna de actividad reciente en calculadoras y utilidades */}
              {recentActivities.length > 0 && (
                <div
                  className={`rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800 ${
                    hasActiveDrafts ? "lg:col-span-5" : "lg:col-span-12"
                  }`}
                >
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-gray-700 dark:text-gray-200">
                      <FaHistory className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
                      Actividad reciente
                    </h3>
                    <button
                      type="button"
                      onClick={handleClearRecentActivities}
                      className="text-xs font-medium text-gray-500 transition-colors hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400"
                    >
                      Limpiar historial
                    </button>
                  </div>

                  <ul className="divide-y divide-gray-100 dark:divide-gray-700/80">
                    {recentActivities.map((activity) => {
                      const tool = TOOL_BY_ID[activity.toolId];
                      const IconComponent = tool?.icon ?? FaHistory;
                      return (
                        <li key={activity.toolId} className="py-2.5 first:pt-0 last:pb-0">
                          <Link
                            href={activity.href}
                            className="group flex items-center justify-between gap-3 rounded-lg p-1.5 transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/50"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <div
                                className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${
                                  tool?.iconBgClass ??
                                  "from-slate-600 to-slate-700"
                                } text-white`}
                              >
                                <IconComponent className="h-4 w-4" />
                              </div>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-gray-900 group-hover:text-cyan-700 dark:text-white dark:group-hover:text-cyan-300">
                                  {activity.title}
                                </p>
                                <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                                  {activity.summary}
                                </p>
                              </div>
                            </div>
                            <span className="flex-shrink-0 text-xs text-gray-400 dark:text-gray-500">
                              {formatRelativeDateEs(activity.updatedAt)}
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Bloque 2: Centro de Herramientas */}
        <section aria-labelledby="herramientas-heading" className="space-y-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h2
                id="herramientas-heading"
                className="flex items-center gap-2 text-xl font-bold text-gray-900 dark:text-white"
              >
                <FaLayerGroup className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
                Centro de herramientas
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Todas las utilidades de ContaTools organizadas por área de
                trabajo.
              </p>
            </div>

            {/* Buscador de herramientas */}
            <div className="relative w-full md:w-72">
              <FaSearch className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filtrar herramienta (ej. SAT, PDF, SDI)..."
                aria-label="Filtrar herramientas"
                className="w-full rounded-xl border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm text-gray-900 placeholder-gray-400 focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder-gray-500"
              />
            </div>
          </div>

          {/* Filtros de categoría */}
          <div className="flex flex-wrap gap-2">
            {TOOL_CATEGORIES.map((category) => {
              const isSelected = selectedCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setSelectedCategory(category.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
                    isSelected
                      ? "bg-cyan-700 text-white shadow-sm dark:bg-cyan-600"
                      : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                  }`}
                >
                  <span>{category.label}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      isSelected
                        ? "bg-white/20 text-white"
                        : "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300"
                    }`}
                  >
                    {categoryCounts[category.id]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Grid de herramientas */}
          {filteredTools.length === 0 ? (
            <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center dark:border-gray-700 dark:bg-gray-800">
              <p className="text-sm text-gray-600 dark:text-gray-300">
                No se encontraron herramientas para &ldquo;{searchQuery}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("all");
                }}
                className="mt-3 text-sm font-semibold text-cyan-600 hover:underline dark:text-cyan-400"
              >
                Mostrar todas las herramientas
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filteredTools.map((tool) => {
                const IconComponent = tool.icon;
                return (
                  <Link
                    key={tool.id}
                    href={tool.href}
                    className="group flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan-400/70 hover:shadow-md dark:border-gray-700 dark:bg-gray-800 dark:hover:border-cyan-500/60"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div
                          className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${tool.iconBgClass} text-white shadow-sm transition-transform duration-200 group-hover:scale-105`}
                        >
                          <IconComponent className="h-5 w-5" />
                        </div>
                        <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                          {tool.categoryLabel}
                        </span>
                      </div>

                      <h3 className="mt-4 text-lg font-bold text-gray-900 transition-colors group-hover:text-cyan-700 dark:text-white dark:group-hover:text-cyan-300">
                        {tool.title}
                      </h3>

                      <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                        {tool.description}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {tool.badges.map((badge) => (
                          <span
                            key={badge}
                            className="rounded-md border border-gray-200 bg-gray-50 px-2 py-0.5 text-xs font-medium text-gray-600 dark:border-gray-600 dark:bg-gray-700/60 dark:text-gray-300"
                          >
                            {badge}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-3 text-sm font-semibold text-cyan-700 dark:border-gray-700 dark:text-cyan-400">
                      <span>{tool.actionLabel}</span>
                      <FaArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Bloque 3: Flujos frecuentes */}
        <section
          aria-labelledby="flujos-heading"
          className="rounded-2xl border border-gray-200 bg-white/80 p-6 dark:border-gray-700 dark:bg-gray-800/60"
        >
          <div className="mb-4">
            <h2
              id="flujos-heading"
              className="text-lg font-bold text-gray-900 dark:text-white"
            >
              Flujos de trabajo sugeridos
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Combina herramientas en secuencia según la tarea del día.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {WORKFLOW_SHORTCUTS.map((workflow) => (
              <div
                key={workflow.id}
                className="flex flex-col justify-between rounded-xl border border-gray-200 bg-slate-50/70 p-4 dark:border-gray-700 dark:bg-gray-900/50"
              >
                <div>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                    {workflow.title}
                  </h3>
                  <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                    {workflow.description}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {workflow.steps.map((step) => (
                    <Link
                      key={step.href}
                      href={step.href}
                      className="inline-flex items-center rounded-lg border border-cyan-200 bg-white px-2.5 py-1 text-xs font-semibold text-cyan-700 transition-colors hover:bg-cyan-50 dark:border-cyan-800 dark:bg-gray-800 dark:text-cyan-300 dark:hover:bg-cyan-900/30"
                    >
                      {step.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
