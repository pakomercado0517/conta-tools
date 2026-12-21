"use client";

import Link from "next/link";
import Image from "next/image";
import { Dropdown, DropdownDivider, DropdownItem } from "flowbite-react";
import { useAuth } from "./AuthProvider";
import logo from "@/public/logo_white.svg";
import { IoIosArrowDown } from "react-icons/io";
import {
  FaBars,
  FaHome,
  FaSignInAlt,
  FaSignOutAlt,
  FaTachometerAlt,
  FaThLarge,
  FaTimes,
  FaUser,
  FaUserPlus,
} from "react-icons/fa";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  DASHBOARD_TOOLS,
  TOOL_BY_ID,
  type DashboardToolItem,
} from "./dashboard/toolsCatalog";
import { PARENT_SITE_HOST, PARENT_SITE_URL } from "@/lib/parentSite";

const QUICK_TOOL_IDS = ["contratos", "cotizaciones", "devoluciones"] as const;

const TOOL_GROUPS: {
  title: string;
  items: DashboardToolItem[];
}[] = [
  {
    title: "Documentos e IA",
    items: DASHBOARD_TOOLS.filter((t) => t.category === "documentos"),
  },
  {
    title: "Fiscal y Nómina",
    items: DASHBOARD_TOOLS.filter((t) => t.category === "fiscal"),
  },
  {
    title: "Operación diaria",
    items: DASHBOARD_TOOLS.filter((t) => t.category === "operacion"),
  },
];

function isRouteActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Barra de navegación principal de ContaTools.
 * Adapta enlaces y destino del logo según el estado de sesión del usuario.
 */
export default function NavbarApp() {
  const { user, signOut, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isToolsMenuOpen, setIsToolsMenuOpen] = useState(false);
  const toolsMenuRef = useRef<HTMLDivElement>(null);

  const quickTools = useMemo(
    () => QUICK_TOOL_IDS.map((id) => TOOL_BY_ID[id]),
    []
  );

  const isAnyOtherToolActive = useMemo(
    () =>
      DASHBOARD_TOOLS.some(
        (tool) =>
          !QUICK_TOOL_IDS.includes(
            tool.id as (typeof QUICK_TOOL_IDS)[number]
          ) && isRouteActive(pathname, tool.href)
      ),
    [pathname]
  );

  useEffect(() => {
    setIsToolsMenuOpen(false);
    setIsMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isToolsMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        toolsMenuRef.current &&
        !toolsMenuRef.current.contains(event.target as Node)
      ) {
        setIsToolsMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsToolsMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isToolsMenuOpen]);

  const handleSignOut = async (): Promise<void> => {
    try {
      await signOut();
    } catch (error) {
      console.error("Error signing out:", error);
      router.push("/auth/login");
    }
  };

  const toggleMobileMenu = (): void => {
    setIsMobileMenuOpen((prev) => !prev);
  };

  const closeMobileMenu = (): void => {
    setIsMobileMenuOpen(false);
  };

  const logoHref = user ? "/dashboard" : "/";

  return (
    <nav className="sticky top-0 z-50 bg-gradient-to-r from-cyan-700 to-teal-600 text-white shadow-lg">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo y marca */}
          <div className="flex flex-shrink-0 items-center gap-3">
            <Link
              href={logoHref}
              className="flex items-center space-x-3 transition-opacity hover:opacity-90"
            >
              <Image
                src={logo}
                alt="ContaTools Logo"
                width={40}
                height={40}
                priority={true}
                className="h-10 w-10"
              />
              <div className="flex flex-col">
                <span className="text-xl font-bold tracking-tight">
                  ContaTools
                </span>
                <span className="hidden text-xs text-cyan-100 sm:block">
                  Automatiza tu contabilidad
                </span>
              </div>
            </Link>
            <a
              href={PARENT_SITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden border-l border-cyan-400/50 pl-3 text-xs text-cyan-100 underline-offset-2 transition-colors hover:text-white hover:underline sm:inline"
            >
              {PARENT_SITE_HOST}
            </a>
          </div>

          {/* Navegación Desktop */}
          <div className="hidden items-center space-x-1 lg:flex">
            {loading ? null : user ? (
              <>
                <Link
                  href="/dashboard"
                  className={`flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 ${
                    isRouteActive(pathname, "/dashboard")
                      ? "bg-white/20 text-white shadow-inner"
                      : "text-cyan-50 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <FaTachometerAlt className="mr-1.5 h-4 w-4" />
                  Dashboard
                </Link>

                {quickTools.map((tool) => {
                  const IconComponent = tool.icon;
                  const active = isRouteActive(pathname, tool.href);
                  return (
                    <Link
                      key={tool.href}
                      href={tool.href}
                      className={`flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 ${
                        active
                          ? "bg-white/20 text-white shadow-inner"
                          : "text-cyan-50 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <IconComponent className="mr-1.5 h-4 w-4" />
                      <span>{tool.shortLabel}</span>
                    </Link>
                  );
                })}

                {/* Menú agrupado de todas las herramientas */}
                <div className="relative" ref={toolsMenuRef}>
                  <button
                    type="button"
                    onClick={() => setIsToolsMenuOpen((prev) => !prev)}
                    aria-expanded={isToolsMenuOpen}
                    aria-haspopup="menu"
                    className={`flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 ${
                      isToolsMenuOpen || isAnyOtherToolActive
                        ? "bg-white/20 text-white shadow-inner"
                        : "text-cyan-50 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <FaThLarge className="mr-1.5 h-3.5 w-3.5" />
                    <span>Herramientas</span>
                    <IoIosArrowDown
                      className={`ml-1.5 h-3.5 w-3.5 transition-transform duration-150 ${
                        isToolsMenuOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isToolsMenuOpen && (
                    <div
                      role="menu"
                      className="absolute left-0 top-full z-50 mt-2 w-80 rounded-xl border border-gray-200 bg-white p-3 text-gray-800 shadow-2xl dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                    >
                      <div className="space-y-3">
                        {TOOL_GROUPS.map((group) => (
                          <div key={group.title}>
                            <p className="px-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                              {group.title}
                            </p>
                            <div className="space-y-0.5">
                              {group.items.map((tool) => {
                                const IconComponent = tool.icon;
                                const active = isRouteActive(
                                  pathname,
                                  tool.href
                                );
                                return (
                                  <Link
                                    key={tool.id}
                                    href={tool.href}
                                    role="menuitem"
                                    className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors ${
                                      active
                                        ? "bg-cyan-50 font-semibold text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-300"
                                        : "text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-700/70"
                                    }`}
                                  >
                                    <span
                                      className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md bg-gradient-to-br ${tool.iconBgClass} text-white`}
                                    >
                                      <IconComponent className="h-3.5 w-3.5" />
                                    </span>
                                    <span className="truncate">
                                      {tool.title}
                                    </span>
                                  </Link>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="mt-3 border-t border-gray-100 pt-2 dark:border-gray-700">
                        <Link
                          href="/dashboard"
                          className="flex items-center justify-center rounded-lg bg-cyan-50 px-3 py-1.5 text-xs font-semibold text-cyan-700 transition-colors hover:bg-cyan-100 dark:bg-cyan-900/30 dark:text-cyan-300 dark:hover:bg-cyan-900/50"
                        >
                          Ver resumen en Dashboard
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link
                  href="/"
                  className={`flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 ${
                    isRouteActive(pathname, "/")
                      ? "bg-white/20 text-white"
                      : "text-cyan-50 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <FaHome className="mr-1.5 h-4 w-4" />
                  Inicio
                </Link>
                <Link
                  href="/licensing"
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 ${
                    isRouteActive(pathname, "/licensing")
                      ? "bg-white/20 text-white"
                      : "text-cyan-50 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  Licencias
                </Link>
              </>
            )}
          </div>

          {/* Menú de Usuario Desktop */}
          <div className="hidden items-center space-x-3 lg:flex">
            {loading ? (
              <span className="text-sm text-cyan-100">Cargando...</span>
            ) : user ? (
              <Dropdown
                arrowIcon={false}
                inline
                label={
                  <div className="flex items-center rounded-lg bg-white/10 px-3 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-white/20">
                    <FaUser className="mr-1.5 h-3.5 w-3.5" />
                    <span className="mr-1 max-w-32 truncate">
                      {(user.user_metadata?.full_name as string | undefined) ||
                        user.email?.split("@")[0] ||
                        "Mi Cuenta"}
                    </span>
                    <IoIosArrowDown className="h-3 w-3" />
                  </div>
                }
              >
                <div className="min-w-52 rounded-lg border border-gray-700 bg-gray-800 text-white shadow-lg">
                  <div className="px-4 py-2.5">
                    <p className="text-xs font-medium text-gray-400">
                      Sesión activa
                    </p>
                    <p className="truncate text-xs font-semibold text-gray-200">
                      {user.email}
                    </p>
                  </div>
                  <DropdownDivider />
                  <DropdownItem
                    onClick={() => router.push("/profile/edit")}
                    className="cursor-pointer"
                  >
                    <FaUser className="mr-2 h-4 w-4" />
                    Mi Perfil
                  </DropdownItem>
                  <DropdownItem
                    onClick={handleSignOut}
                    className="cursor-pointer text-red-300 hover:text-red-200"
                  >
                    <FaSignOutAlt className="mr-2 h-4 w-4" />
                    Cerrar Sesión
                  </DropdownItem>
                </div>
              </Dropdown>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/auth/login"
                  className={`flex items-center rounded-lg px-3.5 py-2 text-sm font-medium transition-colors duration-150 ${
                    isRouteActive(pathname, "/auth/login")
                      ? "bg-white/25 text-white"
                      : "bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  <FaSignInAlt className="mr-1.5 h-4 w-4" />
                  Iniciar Sesión
                </Link>
                <Link
                  href="/auth/register"
                  className="flex items-center rounded-lg bg-slate-900/80 px-3.5 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-slate-900"
                >
                  <FaUserPlus className="mr-1.5 h-4 w-4" />
                  Crear cuenta
                </Link>
              </div>
            )}
          </div>

          {/* Botón menú móvil */}
          <button
            onClick={toggleMobileMenu}
            className="rounded-lg p-2 text-white transition-colors duration-150 hover:bg-white/15 lg:hidden"
            aria-label={
              isMobileMenuOpen
                ? "Cerrar menú de navegación"
                : "Abrir menú de navegación"
            }
            type="button"
          >
            {isMobileMenuOpen ? (
              <FaTimes className="h-5 w-5" />
            ) : (
              <FaBars className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* Menú Móvil */}
        {isMobileMenuOpen && (
          <div className="border-t border-cyan-500/40 py-4 lg:hidden">
            <a
              href={PARENT_SITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mb-3 block px-3 text-xs text-cyan-100 underline-offset-2 hover:text-white hover:underline"
              onClick={closeMobileMenu}
            >
              {PARENT_SITE_HOST}
            </a>
            {loading ? (
              <span className="block px-3 py-2 text-sm text-cyan-100">
                Cargando...
              </span>
            ) : user ? (
              <div className="flex flex-col space-y-1.5">
                <Link
                  href="/dashboard"
                  className={`flex items-center rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                    isRouteActive(pathname, "/dashboard")
                      ? "bg-white/20 text-white"
                      : "text-cyan-50 hover:bg-white/10"
                  }`}
                  onClick={closeMobileMenu}
                >
                  <FaTachometerAlt className="mr-2 h-4 w-4" />
                  Dashboard
                </Link>

                <div className="pt-2">
                  <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-cyan-200">
                    Herramientas
                  </p>
                  <div className="space-y-1">
                    {DASHBOARD_TOOLS.map((tool) => {
                      const IconComponent = tool.icon;
                      const active = isRouteActive(pathname, tool.href);
                      return (
                        <Link
                          key={tool.href}
                          href={tool.href}
                          className={`flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                            active
                              ? "bg-white/20 text-white"
                              : "text-cyan-50 hover:bg-white/10"
                          }`}
                          onClick={closeMobileMenu}
                        >
                          <IconComponent className="mr-2.5 h-4 w-4" />
                          {tool.shortLabel}
                        </Link>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-2 space-y-1 border-t border-cyan-500/40 pt-3">
                  <Link
                    href="/profile/edit"
                    className={`flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      isRouteActive(pathname, "/profile")
                        ? "bg-white/20 text-white"
                        : "text-cyan-50 hover:bg-white/10"
                    }`}
                    onClick={closeMobileMenu}
                  >
                    <FaUser className="mr-2 h-4 w-4" />
                    Mi Perfil
                  </Link>
                  <div className="px-3 py-1">
                    <span className="text-xs text-cyan-100">{user.email}</span>
                  </div>
                  <button
                    onClick={() => {
                      void handleSignOut();
                      closeMobileMenu();
                    }}
                    className="flex w-full items-center rounded-lg px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-white/10"
                    type="button"
                  >
                    <FaSignOutAlt className="mr-2 h-4 w-4" />
                    Cerrar Sesión
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col space-y-2">
                <Link
                  href="/"
                  className={`flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isRouteActive(pathname, "/")
                      ? "bg-white/20 text-white"
                      : "text-cyan-50 hover:bg-white/10"
                  }`}
                  onClick={closeMobileMenu}
                >
                  <FaHome className="mr-2 h-4 w-4" />
                  Inicio
                </Link>
                <Link
                  href="/licensing"
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isRouteActive(pathname, "/licensing")
                      ? "bg-white/20 text-white"
                      : "text-cyan-50 hover:bg-white/10"
                  }`}
                  onClick={closeMobileMenu}
                >
                  Licencias
                </Link>
                <div className="mt-2 space-y-2 border-t border-cyan-500/40 pt-3">
                  <Link
                    href="/auth/login"
                    className="flex items-center rounded-lg bg-white/10 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-white/20"
                    onClick={closeMobileMenu}
                  >
                    <FaSignInAlt className="mr-2 h-4 w-4" />
                    Iniciar Sesión
                  </Link>
                  <Link
                    href="/auth/register"
                    className="flex items-center rounded-lg bg-slate-900/80 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-900"
                    onClick={closeMobileMenu}
                  >
                    <FaUserPlus className="mr-2 h-4 w-4" />
                    Crear cuenta
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
