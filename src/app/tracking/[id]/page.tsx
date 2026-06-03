import { createServerClient } from "@/lib/supabase/server";
import { verifyAdminSession } from "@/lib/admin-session";
import { redirect, notFound } from "next/navigation";
import { addEvent, updateEvent, deleteEvent, markDelivered, deleteShipment } from "@/actions/tracking";
import { CheckCircle, ArrowLeft, Trash2, Pencil } from "lucide-react";
import Link from "next/link";

const STATUSES = [
  "Diterima", "Proses", "Siap Muat", "Dalam Perjalanan",
  "Transit", "Tiba di Pelabuhan", "Proses Bongkar", "Pengiriman Terakhir", "Terkirim",
];

const inputClass =
  "w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder:text-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-colors";
const labelClass = "block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5";

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ edit?: string }>;
}

export default async function TrackingDetailPage({ params, searchParams }: Props) {
  const user = await verifyAdminSession();
  if (!user) redirect("/login");

  const { id } = await params;
  const { edit: editId } = await searchParams;
  const supabase = createServerClient();

  const { data: shipment } = await supabase.from("tracking_shipments").select("*").eq("id", id).single();
  if (!shipment) notFound();

  const { data: events } = await supabase
    .from("tracking_events")
    .select("*")
    .eq("resi_id", id)
    .order("waktu", { ascending: false });

  return (
    <div className="p-8">
      <Link
        href="/tracking"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-gray-600 transition-colors mb-6"
      >
        <ArrowLeft size={13} />
        Kembali ke Tracking
      </Link>

      {/* Header shipment */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Nomor Resi</p>
            <h1 className="text-2xl font-bold text-gray-900 font-mono tracking-wider">{shipment.no_resi}</h1>
            <div className="flex items-center gap-3 mt-2 flex-wrap">
              <span className="text-sm text-gray-500">
                <span className="font-medium text-gray-700">{shipment.asal}</span>
                <span className="text-gray-300 mx-1.5">→</span>
                <span className="font-medium text-gray-700">{shipment.tujuan}</span>
              </span>
              <span className="text-xs text-gray-400 bg-gray-100 px-2.5 py-1 rounded-full font-medium">{shipment.layanan}</span>
              {shipment.estimasi_tiba && (
                <span className="text-xs text-gray-400">Estimasi: {shipment.estimasi_tiba}</span>
              )}
            </div>
          </div>
          <span className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${
            shipment.is_delivered ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full ${shipment.is_delivered ? "bg-emerald-500" : "bg-amber-500"}`} />
            {shipment.is_delivered ? "Selesai" : "Aktif"}
          </span>
        </div>

        {!shipment.is_delivered && (
          <div className="flex gap-2 mt-5 pt-5 border-t border-slate-100">
            <form action={markDelivered.bind(null, id)}>
              <button type="submit" className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2.5 rounded-xl text-sm transition-colors">
                <CheckCircle size={15} />
                Mark as Delivered
              </button>
            </form>
            <form action={deleteShipment.bind(null, id)}>
              <button type="submit" className="inline-flex items-center gap-2 text-xs font-semibold text-gray-400 hover:text-red-500 px-3 py-2.5 rounded-xl hover:bg-red-50 transition-all">
                <Trash2 size={13} />
                Hapus Resi
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Tambah status baru */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-5">
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">Tambah Status Baru</h2>
        <form action={addEvent.bind(null, id)} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className={labelClass}>Status *</label>
            <select name="status" required className={inputClass}>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className={labelClass}>Waktu *</label>
            <input name="waktu" type="datetime-local" defaultValue={new Date().toISOString().slice(0, 16)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Catatan</label>
            <input name="catatan" placeholder="Keterangan singkat..." className={inputClass} />
          </div>
          <div className="md:col-span-3">
            <button type="submit" className="bg-red-600 hover:bg-red-700 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition-colors">
              Tambah Status
            </button>
          </div>
        </form>
      </div>

      {/* Timeline */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-5">Riwayat Status</h2>

        {!events?.length ? (
          <p className="text-sm text-gray-400 text-center py-8">Belum ada status.</p>
        ) : (
          <div className="space-y-1">
            {events.map((ev, i) => {
              const isEditing = editId === ev.id;
              const waktuLocal = new Date(ev.waktu).toISOString().slice(0, 16);

              return (
                <div key={ev.id} className={`rounded-xl border transition-all ${isEditing ? "border-red-200 bg-red-50/40" : "border-transparent hover:border-slate-200 hover:bg-slate-50"}`}>
                  {isEditing ? (
                    /* Edit form inline */
                    <div className="p-4">
                      <p className="text-xs font-bold text-red-600 uppercase tracking-wide mb-3">Edit Status</p>
                      <form action={updateEvent.bind(null, ev.id, id)} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className={labelClass}>Status *</label>
                          <select name="status" required defaultValue={ev.status} className={inputClass}>
                            {STATUSES.map((s) => <option key={s}>{s}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className={labelClass}>Waktu *</label>
                          <input name="waktu" type="datetime-local" defaultValue={waktuLocal} required className={inputClass} />
                        </div>
                        <div>
                          <label className={labelClass}>Catatan</label>
                          <input name="catatan" defaultValue={ev.catatan ?? ""} placeholder="Keterangan singkat..." className={inputClass} />
                        </div>
                        <div className="md:col-span-3 flex gap-2">
                          <button type="submit" className="bg-red-600 hover:bg-red-700 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition-colors">
                            Simpan
                          </button>
                          <Link href={`/tracking/${id}`} className="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-gray-500 hover:bg-gray-100 transition-colors">
                            Batal
                          </Link>
                          <form action={deleteEvent.bind(null, ev.id, id)} className="ml-auto">
                            <button type="submit" className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-red-500 px-3 py-2.5 rounded-xl hover:bg-red-50 transition-all">
                              <Trash2 size={12} />
                              Hapus
                            </button>
                          </form>
                        </div>
                      </form>
                    </div>
                  ) : (
                    /* Normal view */
                    <div className="flex items-start gap-3 p-3 group">
                      <div className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${i === 0 ? "bg-red-500" : "bg-slate-300"}`} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className={`text-sm font-semibold ${i === 0 ? "text-gray-900" : "text-gray-500"}`}>{ev.status}</p>
                            <p className="text-xs text-gray-400 mt-0.5">
                              {new Date(ev.waktu).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}
                            </p>
                            {ev.catatan && (
                              <p className={`text-xs mt-1 ${i === 0 ? "text-gray-500" : "text-gray-400"}`}>{ev.catatan}</p>
                            )}
                          </div>
                          <Link
                            href={`/tracking/${id}?edit=${ev.id}`}
                            className="shrink-0 opacity-0 group-hover:opacity-100 inline-flex items-center gap-1 text-xs text-gray-400 hover:text-gray-700 px-2 py-1 rounded-lg hover:bg-white border border-transparent hover:border-slate-200 transition-all"
                          >
                            <Pencil size={11} />
                            Edit
                          </Link>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
