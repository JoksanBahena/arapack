import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex h-full flex-col items-center justify-center gap-2 py-16">
      <h2 className="text-xl font-semibold">No encontrado</h2>
      <p className="text-sm text-gray-600">El registro que buscas no existe o fue eliminado.</p>
      <Link
        href="/dashboard"
        className="mt-4 rounded-md bg-blue-500 px-4 py-2 text-sm text-white transition-colors hover:bg-blue-400"
      >
        Volver al inicio
      </Link>
    </main>
  );
}
