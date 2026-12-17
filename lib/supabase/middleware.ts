import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";

interface SessionCookie {
  name: string;
  value: string;
  options?: Parameters<NextResponse["cookies"]["set"]>[2];
}

interface CreateClientResult {
  supabase: SupabaseClient;
  getResponse: () => NextResponse;
  applySessionCookies: (response: NextResponse) => NextResponse;
}

/**
 * Crea un cliente de Supabase para uso en middleware de Next.js
 * @param request - Request de Next.js
 * @returns Cliente de Supabase y respuesta
 * @throws Error si las variables de entorno no están definidas
 */
export function createClient(request: NextRequest): CreateClientResult {
  // Validar variables de entorno
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      "Missing Supabase environment variables in middleware. Please check NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY"
    );
  }

  let supabaseResponse = NextResponse.next({
    request,
  });
  let sessionCookies: SessionCookie[] = [];

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        sessionCookies = cookiesToSet;
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        supabaseResponse = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options);
        });
      },
    },
  });

  return {
    supabase,
    getResponse: () => supabaseResponse,
    applySessionCookies(response: NextResponse) {
      sessionCookies.forEach(({ name, value, options }) => {
        response.cookies.set(name, value, options);
      });
      return response;
    },
  };
}
