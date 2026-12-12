import SideNav from "@/app/ui/dashboard/sidenav";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen flex-col md:flex-row md:overflow-hidden">
      <div className="w-full flex-none bg-sidebar md:w-64 print:hidden">
        <SideNav />
      </div>
      <div className="min-w-0 flex-grow p-4 sm:p-6 md:overflow-y-auto lg:px-8">{children}</div>
    </div>
  );
}
