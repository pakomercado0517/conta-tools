"use client";
import { useState, useRef, useEffect, FormEvent, ChangeEvent } from "react";
import { Button, Label, TextInput, Select } from "flowbite-react";
import CurrencyInput from "react-currency-input-field";
import PaybackTable from "./PaybackTable";
import PaybackDiscounts from "./PaybackDiscounts";
import PdfTableButton from "./PdfTableButton";
import { LuFactory } from "react-icons/lu";
import { TbSquareRoundedPercentage, TbReceiptTax } from "react-icons/tb";
import { recordToolActivity } from "@/lib/localDrafts";
import { useIgnoreWheel } from "@/hooks/useIgnoreWheel";

interface PaybackFormData {
  name: string;
  percentage: string;
  total: string;
  beforeTax: boolean;
}

interface PaybackResult {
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

const fieldLabelClass =
  "mb-1.5 block text-sm font-medium text-slate-700 dark:text-gray-200";
const hintClass = "mt-1.5 text-xs text-slate-500 dark:text-gray-400";

function discountIsFilled(item: PaybackDiscount): boolean {
  return item.total !== 0 || Boolean(item.date) || Boolean(item.concept?.trim());
}

export default function PaybackForm() {
  const [data, setData] = useState<Partial<PaybackFormData>>({});
  const [cell, setCell] = useState<PaybackResult[]>([]);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [discount, setDiscount] = useState<PaybackDiscount[]>([]);
  const percentageRef = useRef<HTMLInputElement>(null);
  const amountRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const shouldScrollToResultsRef = useRef(false);
  useIgnoreWheel(percentageRef);
  useIgnoreWheel(amountRef);

  useEffect(() => {
    if (!shouldScrollToResultsRef.current) return;
    shouldScrollToResultsRef.current = false;
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [cell]);

  const discountsApply = discount.some(discountIsFilled);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ): void => {
    const { name, value } = e.target;
    setData({
      ...data,
      [name]: value,
    });
  };

  const clearCompanyForm = (): void => {
    setData({
      name: "",
      percentage: "",
      total: "",
    });
    setEditingIndex(null);
  };

  const addCell = (e: FormEvent, arr: PaybackResult): void => {
    e.preventDefault();
    let nextCells: PaybackResult[];
    if (editingIndex !== null) {
      const updated = [...cell];
      updated[editingIndex] = arr;
      nextCells = updated;
    } else {
      nextCells = [...cell, arr];
    }
    setCell(nextCells);
    recordToolActivity({
      toolId: "devoluciones",
      title: "Devoluciones (Payback)",
      summary: `${nextCells.length} registro${nextCells.length === 1 ? "" : "s"} · Último: ${arr.empresa}`,
      href: "/paybackInformation",
    });
    clearCompanyForm();
    shouldScrollToResultsRef.current = true;
  };

  const handleEditRow = (row: PaybackResult, index: number): void => {
    setEditingIndex(index);
    setData({
      name: row.empresa || "",
      percentage: row.percentage || "",
      total: row.monto?.toString() || "",
      beforeTax: row.beforeTax || false,
    });
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleCurrencyInput = (value: string | undefined): void => {
    setData({
      ...data,
      total: value === undefined ? "" : value,
    });
  };

  const handleTax = (e: ChangeEvent<HTMLSelectElement>): void => {
    setData({
      ...data,
      beforeTax: e.target.value === "si",
    });
  };

  const calculateResult = (): PaybackResult | null => {
    if (!data.name || !data.percentage || !data.total) {
      return null;
    }

    const percentage = parseFloat(data.percentage) || 0;
    const total = parseFloat(data.total) || 0;

    if (!data.beforeTax) {
      const totalMount = total * (1 - percentage / 100);
      const comision = total * (percentage / 100);
      return {
        percentage: data.percentage || "",
        beforeTax: false,
        empresa: data.name || "",
        monto: total,
        comision: comision,
        total: totalMount,
      };
    }

    const montoAntesIVA = total / 1.16;
    const getComision = (montoAntesIVA * percentage) / 100;
    const costTotal = total - getComision;
    return {
      beforeTax: true,
      percentage: data.percentage || "",
      empresa: data.name || "",
      monto: total,
      comision: getComision,
      total: costTotal,
    };
  };

  const handleAddRecord = (e: FormEvent): void => {
    e.preventDefault();
    const calculatedResult = calculateResult();
    if (calculatedResult) {
      addCell(e, calculatedResult);
    }
  };

  const taxValue =
    data.beforeTax === undefined ? "" : data.beforeTax ? "si" : "no";

  return (
    <section className="min-w-0 space-y-6">
      <form
        ref={formRef}
        onSubmit={handleAddRecord}
        className="rounded-2xl border border-cyan-200/70 bg-white p-4 shadow-sm dark:border-cyan-900/60 dark:bg-gray-800 sm:p-6"
      >
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          1. Agrega cada empresa
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-gray-300">
          Escribe el monto y el porcentaje de comisión. Puedes sumar varias
          empresas. Los descuentos van en el paso 2 y no forman parte de este
          registro.
        </p>

        {editingIndex !== null && (
          <div className="mt-4 flex flex-col gap-3 rounded-xl border border-cyan-200 bg-cyan-50 px-4 py-3 text-sm text-cyan-950 dark:border-cyan-800 dark:bg-cyan-950/40 dark:text-cyan-100 sm:flex-row sm:items-center sm:justify-between">
            <p>
              Estás corrigiendo a{" "}
              <span className="font-semibold">
                {cell[editingIndex]?.empresa || "esta empresa"}
              </span>
              . Al guardar solo cambia esa fila. Los descuentos se quedan igual.
            </p>
            <button
              type="button"
              onClick={clearCompanyForm}
              className="shrink-0 rounded-lg border border-cyan-300 px-3 py-1.5 text-xs font-semibold text-cyan-800 hover:bg-white dark:border-cyan-700 dark:text-cyan-100 dark:hover:bg-cyan-900"
            >
              Cancelar
            </button>
          </div>
        )}

        <div className="mt-5 grid md:grid-cols-2 md:gap-6">
          <div className="mb-6 w-full">
            <Label htmlFor="name" className={fieldLabelClass}>
              Empresa
            </Label>
            <TextInput
              onChange={handleChange}
              type="text"
              name="name"
              id="name"
              placeholder="Nombre de la empresa"
              required
              icon={LuFactory}
              value={data.name || ""}
            />
          </div>
          <div className="mb-6 w-full">
            <Label htmlFor="percentage" className={fieldLabelClass}>
              Porcentaje de comisión
            </Label>
            <TextInput
              ref={percentageRef}
              onChange={handleChange}
              type="number"
              name="percentage"
              id="percentage"
              min={0}
              placeholder="Ej. 10"
              required
              icon={TbSquareRoundedPercentage}
              value={data.percentage || ""}
            />
            <p className={hintClass}>Solo el número, sin el signo %.</p>
          </div>
          <div className="mb-6 w-full">
            <Label htmlFor="beforeTax" className={fieldLabelClass}>
              ¿La comisión se calcula antes de IVA?
            </Label>
            <Select
              onChange={handleTax}
              name="beforeTax"
              id="beforeTax"
              required
              value={taxValue}
              icon={TbReceiptTax}
            >
              <option value="">Selecciona una opción</option>
              <option value="si">Sí, sobre el monto sin IVA</option>
              <option value="no">No, sobre el monto completo</option>
            </Select>
            <p className={hintClass}>
              Si eliges sí, la comisión usa el monto dividido entre 1.16.
            </p>
          </div>
          <div className="mb-6 w-full">
            <Label htmlFor="total" className={fieldLabelClass}>
              Monto
            </Label>
            <CurrencyInput
              ref={amountRef}
              id="total"
              name="total"
              placeholder="$0.00"
              decimalsLimit={2}
              value={data.total || ""}
              onValueChange={handleCurrencyInput}
              className="w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2.5 text-sm text-slate-900 focus:border-cyan-500 focus:ring-cyan-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              intlConfig={{ locale: "es-MX", currency: "MXN" }}
            />
            <p className={hintClass}>
              Cantidad sobre la que se aplica el porcentaje.
            </p>
          </div>
        </div>

        <div className="flex justify-stretch sm:justify-end">
          <Button
            type="submit"
            className="w-full bg-cyan-600 font-semibold text-white hover:bg-cyan-700 sm:w-auto"
            disabled={!data.name || !data.percentage || !data.total || taxValue === ""}
          >
            {editingIndex !== null ? "Guardar cambios" : "Agregar empresa"}
          </Button>
        </div>
      </form>

      <section className="rounded-2xl border border-cyan-200/70 bg-white p-4 shadow-sm dark:border-cyan-900/60 dark:bg-gray-800 sm:p-6">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          2. Descuentos al total
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-gray-300">
          Opcional. Se restan de la suma de todas las empresas, aunque ya las
          hayas agregado. No hace falta editar un registro ni recargar la
          página: el total de abajo cambia en cuanto escribes el monto.
        </p>
        <div className="mt-4">
          <PaybackDiscounts discount={discount} setDiscount={setDiscount} />
        </div>
      </section>

      {cell.length > 0 ? (
        <div ref={resultsRef} className="min-w-0 scroll-mt-20 space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-600 dark:text-gray-300">
              3. Revisa el monto a devolver y, si ya está listo, descárgalo.
            </p>
            <PdfTableButton
              data={cell}
              discount={discount}
              isChecked={discountsApply}
            />
          </div>
          <PaybackTable
            data={cell}
            discount={discount}
            isChecked={discountsApply}
            setCell={setCell}
            onEdit={handleEditRow}
          />
        </div>
      ) : (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white/70 px-4 py-6 text-center text-sm text-slate-600 dark:border-gray-600 dark:bg-gray-800/60 dark:text-gray-300 sm:px-5">
          Cuando agregues la primera empresa, aquí verás el monto a devolver.
          Si también capturas descuentos, se restarán en ese total.
        </p>
      )}
    </section>
  );
}
