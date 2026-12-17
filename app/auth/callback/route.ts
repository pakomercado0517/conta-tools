import { NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

const OTP_TYPES: readonly EmailOtpType[] = [
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
];

function safeNextPath(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return "/dashboard";
  }
  return value;
}

function isEmailOtpType(value: string | null): value is EmailOtpType {
  return OTP_TYPES.includes(value as EmailOtpType);
}

/**
 * Cierra el enlace de confirmación de Supabase.
 * Acepta el code de PKCE o token_hash del correo y deja la sesión en cookies.
 */
export async function GET(request: Request): Promise<NextResponse> {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  const next = safeNextPath(searchParams.get("next"));
  const loginUrl = new URL("/auth/login", origin);
  loginUrl.searchParams.set("error", "confirm");

  const supabase = await createClient();

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(new URL(next, origin));
    }
    console.error("Auth callback code exchange failed:", error.message);
    return NextResponse.redirect(loginUrl);
  }

  if (tokenHash && isEmailOtpType(type)) {
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });
    if (!error) {
      const destination = type === "recovery" ? "/auth/reset-password" : next;
      return NextResponse.redirect(new URL(destination, origin));
    }
    console.error("Auth callback token verification failed:", error.message);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.redirect(loginUrl);
}
