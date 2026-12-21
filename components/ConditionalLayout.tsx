"use client";

import { usePathname } from "next/navigation";
import { ReactNode } from "react";
import NavbarApp from "@/components/NavbarApp";
import FooterComponent from "@/components/FooterComponent";

// Props del componente ConditionalLayout
interface ConditionalLayoutProps {
  children: ReactNode;
}

/**
 * Componente de layout condicional
 * Muestra diferentes layouts según la ruta actual
 * - Página principal ('/'): Solo el contenido de la página
 * - Otras rutas: Layout completo con navbar y footer
 */
export default function ConditionalLayout({
  children,
}: ConditionalLayoutProps) {
  const pathname = usePathname();

  // Si está en la página principal ('/'), no mostrar navbar ni footer
  const isHomePage: boolean = pathname === "/";

  if (isHomePage) {
    return <div>{children}</div>;
  }

  // Para todas las demás rutas, mostrar el layout completo
  return (
    <div>
      <div className="grid min-h-[100dvh] grid-rows-[auto,1fr,auto]">
        <NavbarApp />
        <div className="app-canvas animate-fade">{children}</div>
        <FooterComponent />
      </div>
    </div>
  );
}
