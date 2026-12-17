"use client";

import { useState, Suspense, FormEvent, ChangeEvent } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Card, Button, TextInput, Label, Alert } from "flowbite-react";
import {
  FaEnvelope,
  FaArrowLeft,
  FaPaperPlane,
  FaCheckCircle,
} from "react-icons/fa";
import { useAuth } from "@/components/AuthProvider";
import { getContextualError } from "@/lib/supabase/errorTranslations";

function ResendConfirmationContent() {
  const searchParams = useSearchParams();
  const { resendSignupConfirmation } = useAuth();
  const [email, setEmail] = useState(searchParams.get("email") ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    const trimmedEmail = email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!trimmedEmail || !emailRegex.test(trimmedEmail)) {
      setError("Ingresa un correo electrónico válido");
      setLoading(false);
      return;
    }

    try {
      const { error: resendError } =
        await resendSignupConfirmation(trimmedEmail);

      if (resendError) {
        setError(getContextualError(resendError, "resend"));
      } else {
        setSuccess(
          "Si la cuenta existe y aún no está confirmada, enviamos un nuevo enlace a ese correo. Revisa también la carpeta de spam."
        );
      }
    } catch (submitError) {
      console.error("Resend confirmation error:", submitError);
      setError(getContextualError(submitError, "resend"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-200px)] items-center justify-center px-4 py-8">
      <Card className="w-full max-w-md">
        <div className="space-y-6">
          <header className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Reenviar confirmación
            </h1>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              Te enviamos de nuevo el enlace para activar tu cuenta de
              ContaTools
            </p>
          </header>

          {error && (
            <Alert color="failure" className="text-sm">
              {error}
            </Alert>
          )}

          {success && (
            <Alert color="success" className="text-sm" icon={FaCheckCircle}>
              {success}
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="email" value="Correo Electrónico" />
              <TextInput
                id="email"
                name="email"
                type="email"
                icon={FaEnvelope}
                placeholder="tu@email.com"
                value={email}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  setEmail(e.target.value)
                }
                required
                disabled={loading}
                autoComplete="email"
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              <FaPaperPlane className="mr-2" />
              {loading ? "Enviando..." : "Reenviar correo"}
            </Button>
          </form>

          <footer className="space-y-2 text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              <Link
                href="/auth/login"
                className="font-medium text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200"
              >
                Volver a iniciar sesión
              </Link>
            </p>
            <Link
              href="/"
              className="inline-flex items-center text-sm text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
            >
              <FaArrowLeft className="mr-2" />
              Volver al inicio
            </Link>
          </footer>
        </div>
      </Card>
    </div>
  );
}

export default function ResendConfirmationPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[calc(100vh-200px)] items-center justify-center">
          <p className="text-sm text-gray-600 dark:text-gray-400">Cargando...</p>
        </div>
      }
    >
      <ResendConfirmationContent />
    </Suspense>
  );
}
