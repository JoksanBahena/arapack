"use client";

import { authenticate } from "@/app/lib/actions";
import { ExclamationCircleIcon, KeyIcon, UserIcon } from "@heroicons/react/24/outline";
import { ArrowRightIcon } from "@heroicons/react/20/solid";
import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { Button } from "./button";

export default function LoginForm() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";
  const expired = searchParams.get("expired");
  const [errorMessage, formAction, isPending] = useActionState(authenticate, undefined);

  return (
    <form action={formAction} className="space-y-3">
      <div className="flex-1 rounded-lg bg-white px-6 pb-4 pt-8 shadow-sm">
        <h1 className="mb-3 text-2xl font-semibold">Inicia sesión para continuar</h1>
        {expired && !errorMessage && (
          <p className="mb-2 text-sm text-amber-600">Tu sesión expiró. Vuelve a entrar.</p>
        )}
        <label className="mb-2 mt-5 block text-xs font-medium text-gray-900" htmlFor="username">
          Usuario
        </label>
        <div className="relative">
          <input
            className="peer block w-full rounded-md border border-gray-200 py-[9px] pl-10 text-sm outline-2 placeholder:text-gray-500"
            id="username"
            name="username"
            autoComplete="username"
            placeholder="Tu usuario"
            required
          />
          <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-gray-500 peer-focus:text-gray-900" />
        </div>
        <label className="mb-2 mt-4 block text-xs font-medium text-gray-900" htmlFor="password">
          Contraseña
        </label>
        <div className="relative">
          <input
            className="peer block w-full rounded-md border border-gray-200 py-[9px] pl-10 text-sm outline-2 placeholder:text-gray-500"
            id="password"
            type="password"
            name="password"
            autoComplete="current-password"
            placeholder="Tu contraseña"
            required
          />
          <KeyIcon className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-gray-500 peer-focus:text-gray-900" />
        </div>
        <input type="hidden" name="redirectTo" value={callbackUrl} />
        <Button className="mt-6 w-full" aria-disabled={isPending} disabled={isPending}>
          {isPending ? "Entrando..." : "Entrar"}
          <ArrowRightIcon className="ml-auto h-5 w-5 text-gray-50" />
        </Button>
        <div className="flex min-h-8 items-end space-x-1" aria-live="polite">
          {errorMessage && (
            <>
              <ExclamationCircleIcon className="h-5 w-5 shrink-0 text-red-500" />
              <p className="text-sm text-red-500">{errorMessage}</p>
            </>
          )}
        </div>
      </div>
    </form>
  );
}
