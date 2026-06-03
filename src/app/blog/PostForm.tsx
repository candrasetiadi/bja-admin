"use client";
import { useState, useTransition } from "react";
import { createPost, updatePost, deletePost } from "@/actions/blog";
import { MarkdownEditor } from "@/components/MarkdownEditor";
import { Trash2 } from "lucide-react";

const CATEGORIES = ["Tips Pengiriman", "Info Cargo Laut", "Update Layanan", "Panduan Packing", "Berita & Promo", "Umum"];

interface Props {
  post?: {
    id: string;
    slug: string;
    title: string;
    excerpt: string;
    content: string;
    category: string;
    cover?: string | null;
    author: string;
    published: boolean;
    date: string;
  };
}

const inputClass =
  "w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder:text-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-colors";
const labelClass = "block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5";

export function PostForm({ post }: Props) {
  const isEdit = !!post;
  const [content, setContent] = useState(post?.content ?? "");
  const [pending, startTransition] = useTransition();
  const [confirmDelete, setConfirmDelete] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    fd.set("content", content);
    startTransition(() => {
      if (isEdit) updatePost(post.id, fd);
      else createPost(fd);
    });
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-7">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
            {isEdit ? "Edit Artikel" : "Artikel Baru"}
          </h1>
          {isEdit && <p className="text-sm text-gray-400 mt-0.5 font-mono">{post.slug}</p>}
        </div>
        {isEdit && !confirmDelete && (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="inline-flex items-center gap-2 text-xs font-semibold text-gray-400 hover:text-red-500 transition-colors px-3 py-2 rounded-lg hover:bg-red-50"
          >
            <Trash2 size={13} />
            Hapus Artikel
          </button>
        )}
      </div>

      {confirmDelete && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 flex items-center justify-between gap-4">
          <p className="text-sm font-semibold text-red-700">Yakin ingin menghapus artikel ini?</p>
          <div className="flex gap-2 shrink-0">
            <button
              onClick={() => setConfirmDelete(false)}
              className="text-xs px-3 py-2 rounded-lg border border-gray-200 font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
            >
              Batal
            </button>
            <form action={deletePost.bind(null, post!.id)}>
              <button
                type="submit"
                className="text-xs px-3 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold transition-colors"
              >
                Hapus Permanen
              </button>
            </form>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6 space-y-5">
          <div>
            <label className={labelClass}>Judul Artikel *</label>
            <input
              name="title"
              required
              defaultValue={post?.title}
              className={inputClass}
              placeholder="Tulis judul yang menarik..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Slug URL *</label>
              <input
                name="slug"
                required
                defaultValue={post?.slug}
                className={`${inputClass} font-mono text-xs`}
                placeholder="judul-artikel-saya"
              />
            </div>
            <div>
              <label className={labelClass}>Kategori</label>
              <select name="category" defaultValue={post?.category ?? "Umum"} className={inputClass}>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className={labelClass}>Ringkasan (Excerpt) *</label>
            <textarea
              name="excerpt"
              required
              rows={2}
              defaultValue={post?.excerpt}
              className={`${inputClass} resize-none`}
              placeholder="Ringkasan singkat untuk ditampilkan di halaman blog..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>URL Gambar Cover</label>
              <input
                name="cover"
                defaultValue={post?.cover ?? ""}
                className={inputClass}
                placeholder="/blog/nama-gambar.jpg"
              />
            </div>
            <div>
              <label className={labelClass}>Penulis</label>
              <input
                name="author"
                defaultValue={post?.author ?? "Tim BJA Logistic"}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
            <div>
              <label className={labelClass}>Tanggal Publikasi</label>
              <input
                name="date"
                type="date"
                defaultValue={post?.date ?? new Date().toISOString().slice(0, 10)}
                className={inputClass}
              />
            </div>
            <div className="flex items-center gap-3 pb-1">
              <div className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  name="published"
                  value="true"
                  id="published"
                  defaultChecked={post?.published}
                  className="sr-only peer"
                />
                <label
                  htmlFor="published"
                  className="flex items-center gap-3 cursor-pointer select-none"
                >
                  <div className="w-10 h-6 bg-gray-200 peer-checked:bg-red-600 rounded-full transition-colors relative after:absolute after:left-1 after:top-1 after:w-4 after:h-4 after:bg-white after:rounded-full after:transition-all peer-checked:after:left-5" />
                  <span className="text-sm font-semibold text-gray-700">Publikasikan sekarang</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6">
          <label className={labelClass}>Isi Artikel *</label>
          <div className="mt-1">
            <MarkdownEditor value={content} onChange={setContent} />
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={pending}
            className="bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-bold px-6 py-3 rounded-xl text-sm transition-colors"
          >
            {pending ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : "Publikasikan Artikel"}
          </button>
          <a
            href="/blog"
            className="px-6 py-3 rounded-xl border border-slate-200 text-sm font-semibold text-gray-500 hover:bg-gray-50 transition-colors"
          >
            Batal
          </a>
        </div>
      </form>
    </div>
  );
}
