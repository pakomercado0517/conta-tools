import PaybackForm from "@/components/PaybackForm";
import type { Metadata } from "next";

// Metadatos de la página
export const metadata: Metadata = {
  title: "Registro de devolución",
  description:
    "Calcula el monto a devolver con información detallada del payback",
};

/**
 * Página de información de payback/devolución
 * Permite calcular montos de devolución usando el componente PaybackForm
 */
export default function PaybackInformationPage() {
  return (
    <section className="overflow-x-hidden px-4 py-8 sm:px-6">
      <h1 className="mb-2 text-center text-2xl font-semibold text-slate-800 dark:text-gray-100 sm:text-3xl">
        Obtener monto a devolver
      </h1>
      <p className="mx-auto mb-6 max-w-2xl text-center text-sm text-slate-600 dark:text-gray-300">
        Primero agrega cada empresa. Después, si hace falta, resta descuentos
        del total. El resultado se actualiza solo.
      </p>
      <article className="mx-auto w-full min-w-0 max-w-5xl">
        <PaybackForm />
      </article>
    </section>
  );
}
