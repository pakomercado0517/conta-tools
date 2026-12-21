"use client";
import { Label, TextInput } from "flowbite-react";
import { ChangeEvent, useRef } from "react";
import { RiDeleteBin6Line } from "react-icons/ri";
import { useIgnoreWheel } from "@/hooks/useIgnoreWheel";

interface PaybackDiscount {
  total: number;
  date: string;
  concept: string;
}

interface PaybackDiscountsProps {
  discount: PaybackDiscount[];
  setDiscount: React.Dispatch<React.SetStateAction<PaybackDiscount[]>>;
}

function DiscountAmountInput({
  id,
  value,
  onChange,
}: {
  id: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  useIgnoreWheel(inputRef);

  return (
    <TextInput
      ref={inputRef}
      id={id}
      type="number"
      min={0}
      placeholder="0.00"
      name="total"
      value={value}
      onChange={onChange}
    />
  );
}

export default function PaybackDiscounts({
  discount,
  setDiscount,
}: PaybackDiscountsProps) {
  const handleDiscountChange = (
    e: ChangeEvent<HTMLInputElement>,
    index: number
  ): void => {
    const { value, name } = e.target;
    const next = [...discount];
    next[index] = {
      ...next[index],
      [name]: name === "total" ? parseFloat(value) || 0 : value,
    };
    setDiscount(next);
  };

  const addDiscount = (): void => {
    setDiscount((prev) => [...prev, { total: 0, date: "", concept: "" }]);
  };

  const deleteDiscount = (index: number): void => {
    setDiscount((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      {discount.length === 0 ? (
        <p className="text-sm text-slate-600 dark:text-gray-300">
          Todavía no hay descuentos. Úsalos si ya se pagó algo, hay un anticipo
          o cualquier cantidad que deba restarse del total.
        </p>
      ) : (
        <ul className="space-y-3">
          {discount.map((item, index) => (
            <li
              key={index}
              className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-gray-700 dark:bg-gray-900/40"
            >
              <div className="mb-3 flex items-center justify-between gap-3">
                <p className="text-sm font-semibold text-slate-800 dark:text-gray-100">
                  Descuento {index + 1}
                </p>
                <button
                  type="button"
                  onClick={() => deleteDiscount(index)}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-950/40"
                >
                  <RiDeleteBin6Line aria-hidden />
                  Quitar
                </button>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <Label
                    htmlFor={`discount-total-${index}`}
                    className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-gray-200"
                  >
                    Monto a restar
                  </Label>
                  <DiscountAmountInput
                    id={`discount-total-${index}`}
                    value={item.total ? String(item.total) : ""}
                    onChange={(e) => handleDiscountChange(e, index)}
                  />
                </div>
                <div>
                  <Label
                    htmlFor={`discount-date-${index}`}
                    className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-gray-200"
                  >
                    Fecha
                    <span className="ml-1 font-normal text-slate-400">
                      opcional
                    </span>
                  </Label>
                  <TextInput
                    id={`discount-date-${index}`}
                    type="date"
                    name="date"
                    value={item.date}
                    onChange={(e) => handleDiscountChange(e, index)}
                  />
                </div>
                <div>
                  <Label
                    htmlFor={`discount-concept-${index}`}
                    className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-gray-200"
                  >
                    Concepto
                    <span className="ml-1 font-normal text-slate-400">
                      opcional
                    </span>
                  </Label>
                  <TextInput
                    id={`discount-concept-${index}`}
                    placeholder="Ej. Anticipo, pago a trabajador"
                    name="concept"
                    value={item.concept}
                    onChange={(e) => handleDiscountChange(e, index)}
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <button
        type="button"
        onClick={addDiscount}
        className="inline-flex w-full items-center justify-center rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700 sm:w-auto"
      >
        Añadir descuento al total
      </button>
    </div>
  );
}
