import { createServerClient } from "@/lib/supabase/server";
import { verifyAdminSession } from "@/lib/admin-session";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Plus, Package } from "lucide-react";

const STATUS_STYLE: Record<string, string> = {
  "Terkirim":           "bg-emerald-50 text-emerald-700",
  "Pengiriman Terakhir":"bg-blue-50 text-blue-700",
  "Tiba di Pelabuhan":  "bg-cyan-50 text-cyan-700",
  "Proses Bongkar":     "bg-cyan-50 text-cyan-700",
  "Dalam Perjalanan":   "bg-amber-50 text-amber-700",
  "Transit":            "bg-amber-50 text-amber-700",
  "Siap Muat":          "bg-orange-50 text-orange-700",
  "Proses":             "bg-slate-100 text-slate-600",
  "Diterima":           "bg-slate-100 text-slate-600",
};

function statusStyle(s?: string | null) {
  return STATUS_STYLE[s ?? ""] ?? "bg-slate-100 text-slate-500";
}

function fmtWaktu(w?: string | null) {
  if (!w) return "—";
  return new Date(w).toLocaleString("id-ID", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default async function TrackingListPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const user = await verifyAdminSession();
  if (!user) redirect("/login");

  const { q, status } = await searchParams;
  const supabase = createServerClient();

  let query = supabase
    .from("tracking_list")
    .select("id, no_resi, asal, tujuan, layanan, is_delivered, estimasi_tiba, status, waktu, catatan")
    .order("created_at", { ascending: false });

  if (q) query = query.ilike("no_resi", `%${q}%`);
  if (status === "active")    query = query.eq("is_delivered", false);
  if (status === "delivered") query = query.eq("is_delivered", true);

  const { data: rows } = await query;

  const filterTabs = [
    { val: "", label: "Semua" },
    { val: "active", label: "Aktif" },
    { val: "delivered", label: "Selesai" },
  ];

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-7">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Tracking Resi</h1>
          <p className="text-sm text-gray-400 mt-0.5">{rows?.length ?? 0} resi ditemukan</p>
        </div>
        <Link
          href="/tracking/new"
          className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-semibold px-4 py-2.5 rounded-xl text-sm transition-colors"
        >
          <Plus size={16} />
          Resi Baru
        </Link>
      </div>

      <div className="flex gap-3 mb-5">
        <form method="GET" className="flex gap-2 flex-1 max-w-sm">
          <input
            name="q"
            defaultValue={q}
            placeholder="Cari nomor resi..."
            className="flex-1 border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-colors"
          />
          <input type="hidden" name="status" value={status ?? ""} />
          <button type="submit" className="px-4 py-2.5 bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold rounded-xl transition-colors">
            Cari
          </button>
        </form>
        <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-1">
          {filterTabs.map(({ val, label }) => (
            <Link
              key={val}
              href={`/tracking?status=${val}${q ? `&q=${q}` : ""}`}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                (status ?? "") === val ? "bg-gray-900 text-white shadow-sm" : "text-gray-500 hover:text-gray-800"
              }`}
            >
              {label}
            </Link>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {!rows?.length ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
              <Package size={20} className="text-gray-400" />
            </div>
            <p className="text-sm font-semibold text-gray-500">Tidak ada resi ditemukan</p>
            <p className="text-xs text-gray-400 mt-1">Coba ubah filter atau tambah resi baru</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap">No Resi</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap">Asal</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap">Tujuan</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap">Layanan</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap">Status</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap">Waktu Update</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap">Estimasi Tiba</th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wide">Catatan</th>
                  <th className="px-5 py-3.5" />
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={r.id} className={`hover:bg-slate-50 transition-colors ${i < rows.length - 1 ? "border-b border-slate-100" : ""}`}>
                    <td className="px-5 py-3.5 font-mono font-bold text-gray-900 text-xs whitespace-nowrap">{r.no_resi}</td>
                    <td className="px-5 py-3.5 text-gray-600 whitespace-nowrap">{r.asal}</td>
                    <td className="px-5 py-3.5 text-gray-600 whitespace-nowrap">{r.tujuan}</td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className="text-xs text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full font-medium">{r.layanan}</span>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${statusStyle(r.status)}`}>
                        {r.status ?? "—"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-gray-500 text-xs whitespace-nowrap">{fmtWaktu(r.waktu)}</td>
                    <td className="px-5 py-3.5 text-gray-500 text-xs whitespace-nowrap">{r.estimasi_tiba ?? "—"}</td>
                    <td className="px-5 py-3.5 text-gray-500 text-xs max-w-xs truncate">{r.catatan ?? "—"}</td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <Link href={`/tracking/${r.id}`} className="text-xs font-semibold text-red-500 hover:text-red-600 transition-colors">
                        Detail →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
