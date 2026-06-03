import { createServerClient } from "@/lib/supabase/server";
import { verifyAdminSession } from "@/lib/admin-session";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Plus, Pencil, FileText } from "lucide-react";
import { togglePublish } from "@/actions/blog";

export default async function BlogListPage() {
  const user = await verifyAdminSession();
  if (!user) redirect("/login");

  const supabase = createServerClient();
  const { data: posts } = await supabase
    .from("posts")
    .select("id, slug, title, category, published, date")
    .order("date", { ascending: false });

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-7">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Blog</h1>
          <p className="text-sm text-gray-400 mt-0.5">{posts?.length ?? 0} artikel</p>
        </div>
        <Link
          href="/blog/new"
          className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-semibold px-4 py-2.5 rounded-xl text-sm transition-colors"
        >
          <Plus size={16} />
          Artikel Baru
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {!posts?.length ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
              <FileText size={20} className="text-gray-400" />
            </div>
            <p className="text-sm font-semibold text-gray-500">Belum ada artikel</p>
            <p className="text-xs text-gray-400 mt-1">Buat artikel pertama kamu</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wide">Judul</th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wide">Kategori</th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wide">Tanggal</th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-400 uppercase tracking-wide">Status</th>
                <th className="px-6 py-3.5" />
              </tr>
            </thead>
            <tbody>
              {posts.map((post, i) => (
                <tr
                  key={post.id}
                  className={`hover:bg-slate-50 transition-colors ${i < posts.length - 1 ? "border-b border-slate-100" : ""}`}
                >
                  <td className="px-6 py-4 font-medium text-gray-900 max-w-xs truncate">{post.title}</td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
                      {post.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-400 text-sm">{post.date}</td>
                  <td className="px-6 py-4">
                    <form action={async () => {
                      "use server";
                      await togglePublish(post.id, !post.published);
                    }}>
                      <button
                        type="submit"
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-colors ${
                          post.published
                            ? "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                            : "bg-gray-100 text-gray-400 hover:bg-gray-200"
                        }`}
                      >
                        {post.published ? "Dipublikasikan" : "Draft"}
                      </button>
                    </form>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link
                      href={`/blog/${post.id}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-gray-700 transition-colors"
                    >
                      <Pencil size={12} />
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
