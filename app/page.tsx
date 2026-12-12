import ArapackLogo from "@/app/ui/arapack-logo";
import LoginForm from "@/app/ui/login-form";
import { Suspense } from "react";

export const metadata = { title: "Iniciar sesión" };

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="mx-auto flex w-full max-w-[400px] flex-col space-y-2.5 p-4">
        <div className="flex h-24 w-full items-end rounded-lg bg-white p-4 shadow-sm">
          <div className="w-40 text-black">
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
