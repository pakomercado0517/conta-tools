"use client";

import { useEffect, type RefObject } from "react";

/**
 * Mientras el input está enfocado, la rueda del mouse no cambia su valor.
 * El evento se cancela y el campo pierde el foco, así el resto del gesto
 * vuelve a desplazar la página.
 */
export function useIgnoreWheel(
  ref: RefObject<HTMLInputElement | null>
): void {
  useEffect(() => {
    const input = ref.current;
    if (!input) return;

    const onWheel = (event: WheelEvent): void => {
      if (document.activeElement !== input) return;
      event.preventDefault();
      input.blur();
    };

    input.addEventListener("wheel", onWheel, { passive: false });
    return () => input.removeEventListener("wheel", onWheel);
  }, [ref]);
}
