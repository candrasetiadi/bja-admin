import { cookies } from "next/headers";
import { createServerClient } from "@/lib/supabase/server";

export async function verifyAdminSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get("sb-access-token")?.value;
  if (!token) return null;

  const supabase = createServerClient();
  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error || !user) return null;
  return user;
}
