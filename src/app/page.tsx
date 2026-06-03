import { createServerClient } from "@/lib/supabase/server";
import { verifyAdminSession } from "@/lib/admin-session";
import { redirect } from "next/navigation";
import Link from "next/link";
import { FileText, Package, CheckCircle, Clock, ArrowRight } from "lucide-react";

export default async function DashboardPage() {
  const user = await verifyAdminSession();
  if (!user) redirect("/login");

  const supabase = createServerClient();

  const [{ count: totalPosts }, { count: publishedPosts }, { count: activeResi }, { count: deliveredResi }] =
    await Promise.all([
      supabase.from("posts").select("*", { count: "exact", head: true }),
      supabase.from("posts").select("*", { count: "exact", head: true }).eq("published", true),
      supabase.from("tracking_shipments").select("*", { count: "exact", head: true }).eq("is_delivered", false),
      supabase.from("tracking_shipments").select("*", { count: "exact", head: true }).eq("is_delivered", true),
    ]);

  const stats = [
    {
      label: "Total Artikel",
      value: totalPosts ?? 0,
      sub: `${publishedPosts ?? 0} dipublikasikan`,
      icon: FileText,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-500",
      href: "/blog",
    },
    {
      label: "Resi Aktif",
      value: activeResi ?? 0,
      sub: "Dalam pengiriman",
      icon: Clock,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-500",
      href: "/tracking",
    },
    {
      label: "Resi Selesai",
      value: deliveredResi ?? 0,
      sub: "Telah terkirim",
      icon: CheckCircle,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-500",
      href: "/tracking",
    },
    {
      label: "Total Resi",
      value: (activeResi ?? 0) + (deliveredResi ?? 0),
      sub: "Semua waktu",
      icon: Package,
      iconBg: "bg-violet-50",
      iconColor: "text-violet-500",
      href: "/tracking",
    },
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Dashboard</h1>
        <p className="text-sm text-gray-400 mt-1">
          Selamat datang, <span className="text-gray-500 font-medium">{user.email}</span>
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="group bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
          >
            <div className={`w-10 h-10 rounded-xl ${s.iconBg} flex items-center justify-center mb-4`}>
              <s.icon size={18} className={s.iconColor} />
            </div>
            <p className="text-3xl font-bold text-gray-900 tabular-nums">{s.value}</p>
            <p className="text-sm font-semibold text-gray-700 mt-1">{s.label}</p>
            <p className="text-xs text-gray-400 mt-0.5">{s.sub}</p>
          </Link>
        ))}
      </div>

      <div className="mb-3">
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Aksi Cepat</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Link
          href="/blog/new"
          className="group flex items-center gap-4 bg-red-600 hover:bg-red-700 text-white rounded-2xl p-5 transition-all"
        >
          <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <FileText size={18} />
          </div>
          <div className="flex-1">
            <p className="font-bold text-sm">Tulis Artikel Baru</p>
            <p className="text-xs text-white/60 mt-0.5">Buat konten blog baru</p>
          </div>
          <ArrowRight size={16} className="text-white/40 group-hover:text-white/70 group-hover:translate-x-0.5 transition-all" />
        </Link>
        <Link
          href="/tracking/new"
          className="group flex items-center gap-4 bg-gray-900 hover:bg-gray-800 text-white rounded-2xl p-5 transition-all"
        >
          <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
            <Package size={18} />
          </div>
          <div className="flex-1">
            <p className="font-bold text-sm">Input Resi Baru</p>
            <p className="text-xs text-white/50 mt-0.5">Daftarkan pengiriman baru</p>
          </div>
          <ArrowRight size={16} className="text-white/30 group-hover:text-white/60 group-hover:translate-x-0.5 transition-all" />
        </Link>
      </div>
    </div>
  );
}
