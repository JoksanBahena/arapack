import Image from "next/image";

// Logo a color. Guía: sobre fondos oscuros va dentro de un panel blanco; no se recolorea ni se estira.
export default function ArapackLogo() {
  return (
    <div className="flex flex-row items-center gap-2 leading-none md:flex-col">
      <Image
        src="/arapack-logo.png"
        alt="Arapack, Cajas y Especialidades de Cartón"
        className="h-12 w-auto md:h-28"
        width={1200}
        height={1230}
        priority
      />
      <p className="font-display text-2xl font-extrabold tracking-wide text-primary md:hidden">
        ARAPACK
      </p>
    </div>
  );
}
