import { createServerClient } from "@/lib/supabase/server";
import { verifyAdminSession } from "@/lib/admin-session";
import { redirect, notFound } from "next/navigation";
import { PostForm } from "../PostForm";

interface Props { params: Promise<{ id: string }> }

export default async function EditPostPage({ params }: Props) {
  const user = await verifyAdminSession();
  if (!user) redirect("/login");

  const { id } = await params;
  const supabase = createServerClient();
  const { data: post } = await supabase.from("posts").select("*").eq("id", id).single();
  if (!post) notFound();

  return <PostForm post={post} />;
}
