"use client";

import {
  HomeIcon,
  ArchiveBoxIcon,
  ClockIcon,
  Square3Stack3DIcon
} from "@heroicons/react/24/outline";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { AssignmentOutlined } from "@mui/icons-material";

// Map of links to display in the side navigation.
// Depending on the size of the application, this would be stored in a database.
const links = [
  { name: "Inicio", href: "/dashboard", icon: HomeIcon },
  {
    name: "Corrugadora",
    href: "/dashboard/corrugadora",
    icon: ClockIcon,
  },
  {
    name: "Cajas",
    href: "/dashboard/cajas",
    icon: ArchiveBoxIcon,
  },
  {
    name: "Láminas",
    href: "/dashboard/laminas",
    icon: Square3Stack3DIcon,
  },
  {
    name: "Órdenes",
    href: "/dashboard/ordenes",
    icon: AssignmentOutlined,
  },
];

export default function NavLinks() {
  const pathname = usePathname();
  return (
    <>
      {links.map((link) => {
        const LinkIcon = link.icon;
        return (
          <Link
            key={link.name}
            href={link.href}
            className={clsx(
              "flex h-[48px] grow items-center justify-center gap-2 rounded-md p-3 text-sm font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-kraft-200 md:flex-none md:justify-start md:p-2 md:px-3",
              {
                "bg-white/15 text-white [&>svg]:text-kraft-200":
                  link.href === "/dashboard"
                    ? pathname === link.href
                    : pathname.startsWith(link.href),
              }
            )}
          >
            <LinkIcon className="w-6" />
            <p className="hidden md:block">{link.name}</p>
          </Link>
        );
      })}
    </>
  );
}
