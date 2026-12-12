import { logout } from "@/app/lib/actions";
import { fetchCurrentUser } from "@/app/lib/data";
import ArapackLogo from "@/app/ui/arapack-logo";
import NavLinks from "@/app/ui/dashboard/nav-links";
import { PowerIcon, UserCircleIcon } from "@heroicons/react/24/outline";
import Link from "next/link";

const ROLE_LABEL = { admin: "Administrador", planner: "Planeación", viewer: "Consulta" };

export default async function SideNav() {
  const user = await fetchCurrentUser();
  return (
    <div className="flex h-full flex-col bg-sidebar px-3 py-4 text-white md:px-3">
      <Link
        className="mb-3 flex h-20 items-center justify-start rounded-lg bg-surface-raised p-4 md:h-40 md:justify-center"
        href="/dashboard"
      >
        <ArapackLogo />
      </Link>
      <div className="flex grow flex-row justify-between space-x-2 md:flex-col md:space-x-0 md:space-y-1">
        <NavLinks />
        <div className="hidden h-auto w-full grow md:block"></div>
        {user && (
          <div className="hidden items-center gap-2 rounded-md border border-white/10 p-3 text-sm md:flex">
            <UserCircleIcon className="w-6 text-kraft-200" />
            <div>
              <p className="font-medium text-white">{user.full_name || user.username}</p>
              <p className="text-xs text-white/70">{ROLE_LABEL[user.role]}</p>
            </div>
          </div>
        )}
        <form action={logout}>
          <button className="flex h-[48px] w-full grow items-center justify-center gap-2 rounded-md p-3 text-sm font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-kraft-200 md:flex-none md:justify-start md:p-2 md:px-3">
            <PowerIcon className="w-6" />
            <div className="hidden md:block">Cerrar sesión</div>
          </button>
        </form>
      </div>
    </div>
  );
}
