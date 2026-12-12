import ArapackLogo from "@/app/ui/arapack-logo";
import LoginForm from "@/app/ui/login-form";
import { Suspense } from "react";

export const metadata = { title: "Iniciar sesión" };

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-surface">
      <div className="mx-auto flex w-full max-w-[400px] flex-col space-y-2.5 p-4">
        <div className="flex w-full items-center justify-center rounded-lg bg-sidebar p-6 shadow-sm">
          <div className="rounded-lg bg-surface-raised p-3">
            <ArapackLogo />
          </div>
        </div>
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}
