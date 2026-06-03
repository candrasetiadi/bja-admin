"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAdmin } from "@/actions/auth";
import { LayoutDashboard, FileText, Package, LogOut } from "lucide-react";

const navItems = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Blog", href: "/blog", icon: FileText },
  { label: "Tracking Resi", href: "/tracking", icon: Package },
];

export function AdminSidebar() {
  const pathname = usePathname();

  if (pathname === "/login") return null;

  return (
    <aside className="w-60 min-h-screen bg-white flex flex-col shrink-0 border-r border-slate-200">
      {/* Logo */}
      <div className="px-5 pt-6 pb-5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-red-600 flex items-center justify-center shrink-0">
            <span className="text-white font-black text-sm leading-none">B</span>
          </div>
          <div>
            <p className="font-bold text-slate-800 text-sm leading-tight">BJA Admin</p>
            <p className="text-xs text-slate-400 leading-tight mt-0.5">admin.bjalogistic.id</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {navItems.map(({ label, href, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                active
                  ? "bg-red-50 text-red-600"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
              }`}
            >
              <Icon size={16} className={active ? "text-red-500" : "text-slate-400"} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="px-3 py-4 border-t border-slate-100">
        <form action={logoutAdmin}>
          <button
            type="submit"
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-slate-700 hover:bg-slate-50 w-full transition-all"
          >
            <LogOut size={16} />
            Keluar
          </button>
        </form>
      </div>
    </aside>
  );
}
