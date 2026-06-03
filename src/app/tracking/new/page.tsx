import { verifyAdminSession } from "@/lib/admin-session";
import { redirect } from "next/navigation";
import { createShipment } from "@/actions/tracking";

const LAYANAN  = ["Cargo Laut", "Cargo Darat", "Cargo Udara", "Kirim Motor", "Kirim Mobil"];
const KOTA_ASAL = ["Jabodetabek", "Surabaya", "Sidoarjo", "Gresik"];
const STATUSES = [
  "Diterima", "Proses", "Siap Muat", "Dalam Perjalanan",
  "Transit", "Tiba di Pelabuhan", "Proses Bongkar", "Pengiriman Terakhir", "Terkirim",
];

const inputClass =
  "w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder:text-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-colors";
const labelClass = "block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5";

export default async function NewTrackingPage() {
  const user = await verifyAdminSession();
  if (!user) redirect("/login");

  const now = new Date().toISOString().slice(0, 16);

  return (
    <div className="p-8">
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Input Resi Baru</h1>
        <p className="text-sm text-gray-400 mt-0.5">Isi info pengiriman dan status awal sekaligus</p>
      </div>

      <form action={createShipment} className="space-y-5">
        {/* Info Resi */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Info Resi</p>

          <div>
            <label className={labelClass}>Nomor Resi *</label>
            <input
              name="no_resi"
              required
              className={`${inputClass} font-mono uppercase tracking-wider`}
              placeholder="BJA-2026-XXXX"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Kota Asal *</label>
              <select name="asal" required className={inputClass}>
                {KOTA_ASAL.map((k) => <option key={k}>{k}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Kota Tujuan *</label>
              <input name="tujuan" required className={inputClass} placeholder="Manokwari" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Layanan *</label>
              <select name="layanan" required className={inputClass}>
                {LAYANAN.map((l) => <option key={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Estimasi Tiba</label>
              <input name="estimasi_tiba" className={inputClass} placeholder="5 June 2026" />
            </div>
          </div>
        </div>

        {/* Status Awal */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Status Awal</p>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Status *</label>
              <select name="status" required className={inputClass}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Waktu *</label>
              <input name="waktu" type="datetime-local" defaultValue={now} required className={inputClass} />
            </div>
          </div>

          <div>
            <label className={labelClass}>Catatan</label>
            <textarea
              name="catatan"
              rows={2}
              placeholder="mis. Paket masuk & dicatat di gudang asal"
              className={`${inputClass} resize-none`}
            />
          </div>
        </div>

        <div className="flex gap-3">
          <button type="submit" className="bg-red-600 hover:bg-red-700 text-white font-bold px-6 py-3 rounded-xl text-sm transition-colors">
            Daftarkan Resi
          </button>
          <a href="/tracking" className="px-6 py-3 rounded-xl border border-slate-200 text-sm font-semibold text-gray-500 hover:bg-gray-50 transition-colors">
            Batal
          </a>
        </div>
      </form>
    </div>
  );
}
