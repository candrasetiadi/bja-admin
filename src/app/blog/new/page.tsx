import { verifyAdminSession } from "@/lib/admin-session";
import { redirect } from "next/navigation";
import { PostForm } from "../PostForm";

export default async function NewPostPage() {
  const user = await verifyAdminSession();
  if (!user) redirect("/login");
  return <PostForm />;
}
