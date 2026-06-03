"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { verifyAdminSession } from "@/lib/admin-session";

export async function createShipment(formData: FormData) {
  const user = await verifyAdminSession();
  if (!user) redirect("/login");

  const supabase = createServerClient();
  const { data, error } = await supabase.from("tracking_shipments").insert({
    no_resi: String(formData.get("no_resi") ?? "").toUpperCase().trim(),
    asal: String(formData.get("asal") ?? ""),
    tujuan: String(formData.get("tujuan") ?? ""),
    layanan: String(formData.get("layanan") ?? ""),
    estimasi_tiba: String(formData.get("estimasi_tiba") ?? "") || null,
  }).select("id").single();

  if (error) throw new Error(error.message);

  const waktuRaw = String(formData.get("waktu") ?? "");
  await supabase.from("tracking_events").insert({
    resi_id: data.id,
    status: String(formData.get("status") ?? "Diterima"),
    waktu: waktuRaw ? new Date(waktuRaw).toISOString() : new Date().toISOString(),
    catatan: String(formData.get("catatan") ?? ""),
  });

  revalidatePath("/tracking");
  redirect(`/tracking/${data.id}`);
}

export async function addEvent(resiId: string, formData: FormData) {
  const user = await verifyAdminSession();
  if (!user) redirect("/login");

  const supabase = createServerClient();
  const waktuRaw = String(formData.get("waktu") ?? "");
  await supabase.from("tracking_events").insert({
    resi_id: resiId,
    status: String(formData.get("status") ?? ""),
    waktu: waktuRaw ? new Date(waktuRaw).toISOString() : new Date().toISOString(),
    catatan: String(formData.get("catatan") ?? ""),
  });

  revalidatePath(`/tracking/${resiId}`);
}

export async function markDelivered(resiId: string) {
  const user = await verifyAdminSession();
  if (!user) redirect("/login");

  const supabase = createServerClient();
  await supabase.from("tracking_shipments").update({ is_delivered: true }).eq("id", resiId);
  await supabase.from("tracking_events").insert({
    resi_id: resiId,
    status: "Terkirim",
    waktu: new Date().toISOString(),
    catatan: "Paket telah diterima penerima ✓",
  });

  revalidatePath(`/tracking/${resiId}`);
  revalidatePath("/tracking");
}

export async function updateEvent(eventId: string, resiId: string, formData: FormData) {
  const user = await verifyAdminSession();
  if (!user) redirect("/login");

  const supabase = createServerClient();
  const waktuRaw = String(formData.get("waktu") ?? "");
  await supabase.from("tracking_events").update({
    status: String(formData.get("status") ?? ""),
    waktu: waktuRaw ? new Date(waktuRaw).toISOString() : new Date().toISOString(),
    catatan: String(formData.get("catatan") ?? ""),
  }).eq("id", eventId);

  revalidatePath(`/tracking/${resiId}`);
  redirect(`/tracking/${resiId}`);
}

export async function deleteEvent(eventId: string, resiId: string) {
  const user = await verifyAdminSession();
  if (!user) redirect("/login");

  const supabase = createServerClient();
  await supabase.from("tracking_events").delete().eq("id", eventId);

  revalidatePath(`/tracking/${resiId}`);
  redirect(`/tracking/${resiId}`);
}

export async function deleteShipment(resiId: string) {
  const user = await verifyAdminSession();
  if (!user) redirect("/login");

  const supabase = createServerClient();
  await supabase.from("tracking_shipments").delete().eq("id", resiId);
  revalidatePath("/tracking");
  redirect("/tracking");
}
