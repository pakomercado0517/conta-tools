"use client";
import useFormatNumber from "../hooks/useFormatNumber";
import { RiDeleteBin6Line, RiEdit2Line } from "react-icons/ri";

interface PaybackData {
  percentage: string;
  beforeTax: boolean;
  empresa: string;
  monto: number;
  comision: number;
  total: number;
  [key: string]: string | number | boolean | undefined;
}

interface PaybackDiscount {
  total: number;
  date: string;
  concept: string;
}

interface PaybackTableProps {
  data: PaybackData[];
  discount: PaybackDiscount[];
  isChecked: boolean;
  setCell: React.Dispatch<React.SetStateAction<PaybackData[]>>;
  onEdit?: (row: PaybackData, index: number) => void;
}

function formatDiscountDate(value: string): string {
  if (!value) return "Sin fecha";
  const [year, month, day] = value.split("-");
  if (!year || !month || !day) return value;
  const parsed = new Date(Number(year), Number(month) - 1, Number(day));
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function hasDiscountContent(item: PaybackDiscount): boolean {
  return item.total !== 0 || Boolean(item.date) || Boolean(item.concept?.trim());
}

export default function PaybackTable({
  data,
  discount,
  isChecked,
  setCell,
  onEdit,
}: PaybackTableProps) {
  const formatNumber = useFormatNumber();

  const montoTotal = data.reduce((sum, item) => sum + item.monto, 0);
  const comisionTotal = data.reduce((sum, item) => sum + item.comision, 0);
  const discountTotal = isChecked
    ? discount.reduce((sum, item) => sum + (item.total || 0), 0)
    : 0;
  const totalSum =
    data.reduce((sum, item) => sum + item.total, 0) - discountTotal;
  const appliedDiscounts = isChecked ? discount.filter(hasDiscountContent) : [];

  const deleteCell = (index: number): void => {
    setCell((prevDatos) => prevDatos.filter((_, i) => i !== index));
  };

  const metrics: { label: string; value: string; tone?: "accent" | "discount" }[] =
    [
      { label: "Monto", value: formatNumber.format(montoTotal) },
      { label: "Comisiones", value: `-${formatNumber.format(comisionTotal)}` },
      ...(appliedDiscounts.length > 0
        ? [
            {
              label: "Descuentos",
              value: `-${formatNumber.format(discountTotal)}`,
              tone: "discount" as const,
            },
          ]
        : []),
      {
        label: "A devolver",
        value: formatNumber.format(totalSum),
        tone: "accent" as const,
      },
    ];

  return (
    <section className="mb-8 min-w-0 max-w-full overflow-hidden rounded-2xl border border-cyan-200/70 bg-white shadow-sm dark:border-cyan-900/60 dark:bg-gray-800">
      <header className="flex flex-col gap-4 border-b border-slate-200 px-4 py-4 dark:border-gray-700 sm:flex-row sm:items-end sm:justify-between sm:px-5 sm:py-5">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Registros
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-gray-400">
            {data.length === 1 ? "1 empresa" : `${data.length} empresas`}. El
            total ya resta las comisiones
            {appliedDiscounts.length > 0
              ? " y los descuentos que agregaste."
              : "."}
          </p>
        </div>
        <dl className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:justify-end">
          {metrics.map((metric) => (
            <div
              key={metric.label}
              className={`min-w-0 rounded-xl px-3 py-2 sm:min-w-[8.5rem] ${
                metric.tone === "accent"
                  ? "col-span-2 bg-teal-600 text-white sm:col-span-1"
                  : metric.tone === "discount"
                    ? "bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-200"
                    : "bg-slate-50 text-slate-900 dark:bg-gray-900/50 dark:text-gray-100"
              }`}
            >
              <dt
                className={`text-[11px] font-medium uppercase tracking-wide ${
                  metric.tone === "accent"
                    ? "text-teal-100"
                    : metric.tone === "discount"
                      ? "text-rose-600 dark:text-rose-300"
                      : "text-slate-500 dark:text-gray-400"
                }`}
              >
                {metric.label}
              </dt>
              <dd className="mt-0.5 break-words text-sm font-semibold">
                {metric.value}
              </dd>
            </div>
          ))}
        </dl>
      </header>

      <ul className="divide-y divide-slate-100 md:hidden dark:divide-gray-700/80">
        {data.map((row, index) => (
          <li key={`${row.empresa}-${index}`} className="space-y-3 px-4 py-4">
            <div className="flex items-start justify-between gap-3">
              <p className="min-w-0 break-words font-semibold text-slate-900 dark:text-white">
                {row.empresa}
              </p>
              <p className="shrink-0 text-sm font-semibold text-slate-900 dark:text-white">
                {formatNumber.format(row.total)}
              </p>
            </div>
            <dl className="grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-lg bg-slate-50 px-3 py-2 dark:bg-gray-900/50">
                <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-gray-400">
                  Monto
                </dt>
                <dd className="mt-0.5 text-slate-700 dark:text-gray-200">
                  {formatNumber.format(row.monto)}
                </dd>
              </div>
              <div className="rounded-lg bg-slate-50 px-3 py-2 dark:bg-gray-900/50">
                <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-gray-400">
                  Comisión
                </dt>
                <dd className="mt-0.5 font-medium text-teal-700 dark:text-teal-300">
                  -{formatNumber.format(row.comision)}{" "}
                  <span className="font-normal text-slate-500 dark:text-gray-400">
                    ({row.percentage}%)
                  </span>
                </dd>
              </div>
            </dl>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onEdit?.(row, index)}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
              >
                <RiEdit2Line aria-hidden />
                Editar
              </button>
              <button
                type="button"
                onClick={() => deleteCell(index)}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-950/40"
              >
                <RiDeleteBin6Line aria-hidden />
                Eliminar
              </button>
            </div>
          </li>
        ))}
      </ul>

      <div className="hidden min-w-0 overflow-x-auto md:block">
        <table className="w-full min-w-[40rem] text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-gray-700 dark:text-gray-400">
              <th className="px-5 py-3">Empresa</th>
              <th className="px-5 py-3 text-right">Monto</th>
              <th className="px-5 py-3 text-right">Comisión</th>
              <th className="px-5 py-3 text-right">A devolver</th>
              <th className="px-5 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row, index) => (
              <tr
                key={`${row.empresa}-${index}`}
                className="border-b border-slate-100 last:border-b-0 dark:border-gray-700/80"
              >
                <td className="px-5 py-3.5 font-medium text-slate-900 dark:text-white">
                  {row.empresa}
                </td>
                <td className="px-5 py-3.5 text-right text-slate-700 dark:text-gray-200">
                  {formatNumber.format(row.monto)}
                </td>
                <td className="px-5 py-3.5 text-right font-medium text-teal-700 dark:text-teal-300">
                  -{formatNumber.format(row.comision)}{" "}
                  <span className="font-normal text-slate-500 dark:text-gray-400">
                    ({row.percentage}%)
                  </span>
                </td>
                <td className="px-5 py-3.5 text-right font-semibold text-slate-900 dark:text-white">
                  {formatNumber.format(row.total)}
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit?.(row, index)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
                    >
                      <RiEdit2Line aria-hidden />
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCell(index)}
                      className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-950/40"
                    >
                      <RiDeleteBin6Line aria-hidden />
                      Eliminar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {appliedDiscounts.length > 0 && (
        <div className="border-t border-slate-200 px-4 py-4 dark:border-gray-700 sm:px-5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Descuentos
          </h3>
          <ul className="mt-3 divide-y divide-rose-100 dark:divide-rose-950/60">
            {appliedDiscounts.map((item, index) => (
              <li
                key={`${item.date}-${item.concept}-${index}`}
                className="flex flex-col gap-1 py-2.5 text-sm sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="break-words font-medium text-rose-800 dark:text-rose-200">
                    {item.concept?.trim() || "Descuento"}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-gray-400">
                    {formatDiscountDate(item.date)}
                  </p>
                </div>
                <p className="font-semibold text-rose-700 dark:text-rose-300">
                  -{formatNumber.format(item.total || 0)}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}

      <footer className="flex flex-col gap-1 bg-slate-900 px-4 py-4 text-white sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-300">
          Total a devolver
        </p>
        <p className="text-xl font-semibold">{formatNumber.format(totalSum)}</p>
      </footer>
    </section>
  );
}
