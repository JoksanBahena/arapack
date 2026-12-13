"use client";

import { authenticate } from "@/app/lib/actions";
import { ExclamationCircleIcon, EyeIcon, EyeSlashIcon, KeyIcon, UserIcon } from "@heroicons/react/24/outline";
import { ArrowRightIcon } from "@heroicons/react/20/solid";
import { useSearchParams } from "next/navigation";
import { useActionState, useState } from "react";
import { Button } from "./button";
import TextInput from "./text-input";

export default function LoginForm() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";
  const expired = searchParams.get("expired");
  const [errorMessage, formAction, isPending] = useActionState(authenticate, undefined);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={formAction} className="space-y-3">
      <div className="flex-1 rounded-lg border border-line bg-surface-raised px-6 pb-4 pt-8 shadow-sm">
        <h1 className="mb-3 text-2xl font-bold text-ink">Inicia sesión para continuar</h1>
        {expired && !errorMessage && (
          <p className="mb-2 text-sm text-warning">Tu sesión expiró. Vuelve a entrar.</p>
        )}
        <div className="mt-5">
          <TextInput
            label="Usuario"
            id="username"
            name="username"
            autoComplete="username"
            autoCapitalize="none"
            required
            iconLeft={<UserIcon className="h-5 w-5" />}
          />
          <TextInput
            label="Contraseña"
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            iconLeft={<KeyIcon className="h-5 w-5" />}
            iconRight={showPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
            onIconClick={() => setShowPassword((v) => !v)}
            iconLabel={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
          />
        </div>
        <input type="hidden" name="redirectTo" value={callbackUrl} />
        <Button size="lg" className="mt-2 w-full" aria-disabled={isPending} disabled={isPending}>
          {isPending ? "Entrando..." : "Entrar"}
          <ArrowRightIcon className="ml-auto h-5 w-5" />
        </Button>
        <div className="flex min-h-8 items-end space-x-1" aria-live="polite">
          {errorMessage && (
            <>
              <ExclamationCircleIcon className="h-5 w-5 shrink-0 text-danger" />
              <p className="text-sm text-danger">{errorMessage}</p>
            </>
          )}
        </div>
      </div>
    </form>
  );
}
