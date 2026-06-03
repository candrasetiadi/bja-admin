"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { verifyAdminSession } from "@/lib/admin-session";

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

export async function createPost(formData: FormData) {
  const user = await verifyAdminSession();
  if (!user) redirect("/login");

  const title = String(formData.get("title") ?? "");
  const slug = String(formData.get("slug") || slugify(title));
  const supabase = createServerClient();

  const { data, error } = await supabase.from("posts").insert({
    slug,
    title,
    excerpt: String(formData.get("excerpt") ?? ""),
    content: String(formData.get("content") ?? ""),
    category: String(formData.get("category") ?? "Umum"),
    cover: String(formData.get("cover") ?? "") || null,
    author: String(formData.get("author") ?? "Tim BJA Logistic"),
    published: formData.get("published") === "true",
    date: String(formData.get("date") ?? new Date().toISOString().slice(0, 10)),
  }).select("id").single();

  if (error) throw new Error(error.message);
  revalidatePath("/blog");
  redirect(`/blog/${data.id}`);
}

export async function updatePost(id: string, formData: FormData) {
  const user = await verifyAdminSession();
  if (!user) redirect("/login");

  const supabase = createServerClient();
  const { error } = await supabase.from("posts").update({
    title: String(formData.get("title") ?? ""),
    slug: String(formData.get("slug") ?? ""),
    excerpt: String(formData.get("excerpt") ?? ""),
    content: String(formData.get("content") ?? ""),
    category: String(formData.get("category") ?? "Umum"),
    cover: String(formData.get("cover") ?? "") || null,
    author: String(formData.get("author") ?? "Tim BJA Logistic"),
    published: formData.get("published") === "true",
    date: String(formData.get("date") ?? ""),
    updated_at: new Date().toISOString(),
  }).eq("id", id);

  if (error) throw new Error(error.message);
  revalidatePath("/blog");
  redirect(`/blog/${id}`);
}

export async function deletePost(id: string) {
  const user = await verifyAdminSession();
  if (!user) redirect("/login");

  const supabase = createServerClient();
  await supabase.from("posts").delete().eq("id", id);
  revalidatePath("/blog");
  redirect("/blog");
}

export async function togglePublish(id: string, published: boolean) {
  const user = await verifyAdminSession();
  if (!user) redirect("/login");

  const supabase = createServerClient();
  await supabase.from("posts").update({ published, updated_at: new Date().toISOString() }).eq("id", id);
  revalidatePath("/blog");
}
