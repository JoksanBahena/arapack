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
    <div className="flex h-full flex-col px-3 py-4 md:px-2">
      <Link
        className="mb-2 flex h-20 items-end justify-start rounded-md bg-gray-100 p-4 md:h-40"
        href="/dashboard"
      >
        <div className="w-32 text-black md:w-40">
          <ArapackLogo />
        </div>
      </Link>
      <div className="flex grow flex-row justify-between space-x-2 md:flex-col md:space-x-0 md:space-y-2">
        <NavLinks />
        <div className="hidden h-auto w-full grow rounded-md bg-gray-50 md:block"></div>
        {user && (
          <div className="hidden items-center gap-2 rounded-md bg-gray-50 p-3 text-sm md:flex">
            <UserCircleIcon className="w-6 text-gray-500" />
            <div>
              <p className="font-medium">{user.full_name || user.username}</p>
              <p className="text-xs text-gray-500">{ROLE_LABEL[user.role]}</p>
            </div>
          </div>
        )}
        <form action={logout}>
          <button className="flex h-[48px] w-full grow items-center justify-center gap-2 rounded-md bg-gray-50 p-3 text-sm font-medium hover:bg-sky-100 hover:text-blue-600 md:flex-none md:justify-start md:p-2 md:px-3">
            <PowerIcon className="w-6" />
            <div className="hidden md:block">Cerrar sesión</div>
          </button>
        </form>
      </div>
    </div>
  );
}
