"use client";
import { useState, useTransition, useRef } from "react";
import { createPost, updatePost, deletePost } from "@/actions/blog";
import { RichEditor } from "@/components/RichEditor";
import { Trash2, X, Search, Upload, Loader2 } from "lucide-react";

const CATEGORIES = ["Tips Pengiriman", "Info Cargo Laut", "Update Layanan", "Panduan Packing", "Berita & Promo", "Umum"];

interface Post {
  id: string; slug: string; title: string; excerpt: string;
  content: string; category: string; cover?: string | null;
  cover_alt?: string | null; author: string; published: boolean; date: string;
  meta_title?: string | null; meta_desc?: string | null;
  focus_keyword?: string | null; tags?: string[] | null;
  og_title?: string | null; og_desc?: string | null; og_image?: string | null;
}

const inputClass =
  "w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder:text-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-colors";
const labelClass = "block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5";
const sectionClass = "bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4";
const sectionTitle = "text-xs font-bold text-gray-400 uppercase tracking-widest mb-1";

function CharCount({ value, max }: { value: string; max: number }) {
  const len = value.length;
  const over = len > max;
  const near = len > max * 0.85;
  return (
    <span className={`text-xs font-medium tabular-nums ${over ? "text-red-500" : near ? "text-amber-500" : "text-gray-300"}`}>
      {len}/{max}
    </span>
  );
}

function TagInput({ defaultTags }: { defaultTags: string[] }) {
  const [tags, setTags] = useState<string[]>(defaultTags);
  const [input, setInput] = useState("");

  function addTag(raw: string) {
    const tag = raw.trim().replace(/,+$/, "").trim();
    if (tag && !tags.includes(tag)) setTags(prev => [...prev, tag]);
    setInput("");
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addTag(input); }
    if (e.key === "Backspace" && !input) setTags(prev => prev.slice(0, -1));
  }

  return (
    <div>
      <input type="hidden" name="tags" value={tags.join(",")} />
      <div className="flex flex-wrap gap-2 p-3 min-h-[46px] border border-slate-200 rounded-xl bg-white focus-within:ring-2 focus-within:ring-red-500/20 focus-within:border-red-500 transition-colors">
        {tags.map(t => (
          <span key={t} className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 text-xs font-medium px-2.5 py-1 rounded-full">
            {t}
            <button type="button" onClick={() => setTags(prev => prev.filter(x => x !== t))} className="text-slate-400 hover:text-slate-700 transition-colors">
              <X size={11} />
            </button>
          </span>
        ))}
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          onBlur={() => input && addTag(input)}
          placeholder={tags.length ? "" : "Ketik tag, tekan Enter atau koma..."}
          className="flex-1 min-w-[140px] text-sm outline-none bg-transparent placeholder:text-gray-300 text-gray-900"
        />
      </div>
      <p className="text-xs text-gray-400 mt-1.5">Pisahkan dengan Enter atau koma</p>
    </div>
  );
}

function SeoPreview({ title, slug, desc, keyword }: { title: string; slug: string; desc: string; keyword: string }) {
  function highlight(text: string) {
    if (!keyword.trim()) return <>{text}</>;
    const parts = text.split(new RegExp(`(${keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi"));
    return <>{parts.map((p, i) => p.toLowerCase() === keyword.toLowerCase() ? <mark key={i} className="bg-yellow-100 text-yellow-800 rounded px-0.5">{p}</mark> : p)}</>;
  }

  const displayTitle = title || "Meta Title";
  const displayDesc  = desc || "Meta description akan tampil di sini...";
  const displaySlug  = slug ? `bjalogistic.id › blog › ${slug}` : "bjalogistic.id › blog › slug-artikel";
  const titleTooLong = displayTitle.length > 60;
  const descTooLong  = displayDesc.length > 160;

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <p className={`${sectionTitle} mb-3`}>Google Preview</p>
      <div className="bg-white rounded-lg border border-slate-200 p-4 max-w-xl">
        <p className="text-xs text-green-700 mb-0.5">{displaySlug}</p>
        <p className={`text-base font-medium leading-snug mb-1 truncate ${titleTooLong ? "text-red-500" : "text-blue-700"}`}>
          {highlight(displayTitle)}
        </p>
        <p className={`text-sm leading-relaxed line-clamp-2 ${descTooLong ? "text-red-400" : "text-gray-500"}`}>
          {highlight(displayDesc)}
        </p>
        {(titleTooLong || descTooLong) && (
          <p className="text-xs text-red-400 mt-2">
            {titleTooLong && "⚠ Title terlalu panjang (maks 60 karakter). "}
            {descTooLong && "⚠ Description terlalu panjang (maks 160 karakter)."}
          </p>
        )}
      </div>
    </div>
  );
}

function OgPreview({ title, desc, image, slug }: { title: string; desc: string; image: string; slug: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <p className={`${sectionTitle} mb-3`}>Social / OG Preview</p>
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden max-w-sm">
        {image ? (
          <img src={image} alt="" className="w-full h-36 object-cover bg-slate-100" onError={e => (e.currentTarget.style.display = "none")} />
        ) : (
          <div className="w-full h-36 bg-slate-100 flex items-center justify-center text-xs text-slate-400">
            OG Image Preview
          </div>
        )}
        <div className="p-3 border-t border-slate-100">
          <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">bjalogistic.id</p>
          <p className="text-sm font-bold text-gray-900 leading-snug line-clamp-2">{title || "OG Title"}</p>
          <p className="text-xs text-gray-500 mt-1 line-clamp-2">{desc || "OG description..."}</p>
        </div>
      </div>
    </div>
  );
}

export function PostForm({ post }: { post?: Post }) {
  const isEdit = !!post;
  const [content, setContent]             = useState(post?.content ?? "");
  const [pending, startTransition]        = useTransition();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [coverUploading, setCoverUploading] = useState(false);
  const coverFileRef = useRef<HTMLInputElement>(null);

  async function handleCoverUpload(file: File) {
    setCoverUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (json.url) setCover(json.url);
      else alert(json.error ?? "Upload gagal");
    } finally {
      setCoverUploading(false);
    }
  }

  // SEO live state
  const [metaTitle,   setMetaTitle]   = useState(post?.meta_title   ?? "");
  const [metaDesc,    setMetaDesc]    = useState(post?.meta_desc    ?? "");
  const [focusKw,     setFocusKw]     = useState(post?.focus_keyword ?? "");
  const [ogTitle,     setOgTitle]     = useState(post?.og_title     ?? "");
  const [ogDesc,      setOgDesc]      = useState(post?.og_desc      ?? "");
  const [ogImage,     setOgImage]     = useState(post?.og_image     ?? "");
  const [slug,        setSlug]        = useState(post?.slug         ?? "");
  const [cover,       setCover]       = useState(post?.cover        ?? "");

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    fd.set("content", content);
    startTransition(() => { isEdit ? updatePost(post.id, fd) : createPost(fd); });
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-7">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">{isEdit ? "Edit Artikel" : "Artikel Baru"}</h1>
          {isEdit && <p className="text-sm text-gray-400 mt-0.5 font-mono">{post.slug}</p>}
        </div>
        {isEdit && !confirmDelete && (
          <button type="button" onClick={() => setConfirmDelete(true)}
            className="inline-flex items-center gap-2 text-xs font-semibold text-gray-400 hover:text-red-500 px-3 py-2 rounded-lg hover:bg-red-50 transition-colors">
            <Trash2 size={13} /> Hapus Artikel
          </button>
        )}
      </div>

      {confirmDelete && (
        <div className="mb-5 bg-red-50 border border-red-200 rounded-xl p-4 flex items-center justify-between gap-4">
          <p className="text-sm font-semibold text-red-700">Yakin ingin menghapus artikel ini?</p>
          <div className="flex gap-2 shrink-0">
            <button onClick={() => setConfirmDelete(false)} className="text-xs px-3 py-2 rounded-lg border border-gray-200 font-semibold text-gray-600 hover:bg-gray-50">Batal</button>
            <form action={deletePost.bind(null, post!.id)}>
              <button type="submit" className="text-xs px-3 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold">Hapus Permanen</button>
            </form>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* ── Informasi Dasar ── */}
        <div className={sectionClass}>
          <p className={sectionTitle}>Informasi Dasar</p>
          <div>
            <label className={labelClass}>Judul Artikel *</label>
            <input name="title" required defaultValue={post?.title} className={inputClass} placeholder="Tulis judul yang menarik..." />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Slug URL *</label>
              <input name="slug" required value={slug} onChange={e => setSlug(e.target.value)}
                className={`${inputClass} font-mono text-xs`} placeholder="judul-artikel-saya" />
            </div>
            <div>
              <label className={labelClass}>Kategori</label>
              <select name="category" defaultValue={post?.category ?? "Umum"} className={inputClass}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className={labelClass}>Ringkasan (Excerpt) *</label>
            <textarea name="excerpt" required rows={2} defaultValue={post?.excerpt}
              className={`${inputClass} resize-none`} placeholder="Ringkasan singkat untuk ditampilkan di halaman blog..." />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Penulis</label>
              <input name="author" defaultValue={post?.author ?? "Tim BJA Logistic"} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Tanggal Publikasi</label>
              <input name="date" type="date" defaultValue={post?.date ?? new Date().toISOString().slice(0, 10)} className={inputClass} />
            </div>
            <div className="flex items-end pb-0.5">
              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input type="checkbox" name="published" value="true" id="published" defaultChecked={post?.published} className="sr-only peer" />
                <div className="w-10 h-6 bg-gray-200 peer-checked:bg-red-600 rounded-full transition-colors relative
                  after:absolute after:left-1 after:top-1 after:w-4 after:h-4 after:bg-white after:rounded-full after:transition-all peer-checked:after:left-5" />
                <span className="text-sm font-semibold text-gray-700">Publikasikan</span>
              </label>
            </div>
          </div>
        </div>

        {/* ── Cover ── */}
        <div className={sectionClass}>
          <p className={sectionTitle}>Cover</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Gambar Cover</label>
              <div className="flex gap-2">
                <input name="cover" value={cover} onChange={e => setCover(e.target.value)}
                  className={inputClass} placeholder="URL atau upload gambar →" />
                <button
                  type="button"
                  onClick={() => coverFileRef.current?.click()}
                  disabled={coverUploading}
                  className="shrink-0 inline-flex items-center gap-2 px-4 py-3 bg-slate-100 hover:bg-slate-200 disabled:opacity-60 text-slate-700 font-semibold text-sm rounded-xl border border-slate-200 transition-colors whitespace-nowrap"
                >
                  {coverUploading
                    ? <><Loader2 size={14} className="animate-spin" /> Uploading...</>
                    : <><Upload size={14} /> Upload</>}
                </button>
                <input
                  ref={coverFileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  onChange={e => { const f = e.target.files?.[0]; if (f) handleCoverUpload(f); e.target.value = ""; }}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>Alt Text Cover</label>
              <input name="cover_alt" defaultValue={post?.cover_alt ?? ""}
                className={inputClass} placeholder="Deskripsi gambar untuk aksesibilitas & SEO" />
            </div>
          </div>
          {cover && (
            <div className="relative w-fit">
              <img src={cover} alt="" className="h-40 rounded-xl object-cover border border-slate-200 bg-slate-50"
                onError={e => (e.currentTarget.style.display = "none")} />
              <button
                type="button"
                onClick={() => setCover("")}
                className="absolute top-2 right-2 w-6 h-6 bg-black/50 hover:bg-black/70 text-white rounded-full flex items-center justify-center transition-colors"
              >
                <X size={12} />
              </button>
            </div>
          )}
        </div>

        {/* ── Isi Artikel ── */}
        <div className={`${sectionClass} !space-y-3`}>
          <p className={sectionTitle}>Isi Artikel *</p>
          <RichEditor value={content} onChange={setContent} />
        </div>

        {/* ── SEO ── */}
        <div className={sectionClass}>
          <p className={sectionTitle}>SEO</p>
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className={`${labelClass} mb-0`}>Meta Title</label>
              <CharCount value={metaTitle} max={60} />
            </div>
            <input name="meta_title" value={metaTitle} onChange={e => setMetaTitle(e.target.value)}
              className={inputClass} placeholder={post?.title ?? "Judul untuk Google (maks 60 karakter)"} />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className={`${labelClass} mb-0`}>Meta Description</label>
              <CharCount value={metaDesc} max={160} />
            </div>
            <textarea name="meta_desc" value={metaDesc} onChange={e => setMetaDesc(e.target.value)}
              rows={2} className={`${inputClass} resize-none`} placeholder="Deskripsi singkat untuk Google (maks 160 karakter)" />
          </div>
          <div>
            <label className={labelClass}>
              <span className="inline-flex items-center gap-1.5"><Search size={10} /> Focus Keyword</span>
            </label>
            <input name="focus_keyword" value={focusKw} onChange={e => setFocusKw(e.target.value)}
              className={inputClass} placeholder="contoh: cargo laut Jakarta Papua" />
          </div>
          <div>
            <label className={labelClass}>Tags</label>
            <TagInput defaultTags={post?.tags ?? []} />
          </div>

          <SeoPreview
            title={metaTitle || post?.title || ""}
            slug={slug}
            desc={metaDesc || post?.excerpt || ""}
            keyword={focusKw}
          />
        </div>

        {/* ── OG Tags ── */}
        <div className={sectionClass}>
          <p className={sectionTitle}>OG / Social Media Tags</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>OG Title</label>
              <input name="og_title" value={ogTitle} onChange={e => setOgTitle(e.target.value)}
                className={inputClass} placeholder={metaTitle || post?.title || "Judul saat dibagikan di sosmed"} />
            </div>
            <div>
              <label className={labelClass}>OG Image URL</label>
              <input name="og_image" value={ogImage} onChange={e => setOgImage(e.target.value)}
                className={inputClass} placeholder={cover || "/blog/og-default.jpg"} />
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className={`${labelClass} mb-0`}>OG Description</label>
              <CharCount value={ogDesc} max={200} />
            </div>
            <textarea name="og_desc" value={ogDesc} onChange={e => setOgDesc(e.target.value)}
              rows={2} className={`${inputClass} resize-none`} placeholder={metaDesc || post?.excerpt || "Deskripsi saat dibagikan di sosmed"} />
          </div>

          <OgPreview
            title={ogTitle || metaTitle || post?.title || ""}
            desc={ogDesc || metaDesc || post?.excerpt || ""}
            image={ogImage || cover || ""}
            slug={slug}
          />
        </div>

        {/* ── Actions ── */}
        <div className="flex gap-3">
          <button type="submit" disabled={pending}
            className="bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-bold px-6 py-3 rounded-xl text-sm transition-colors">
            {pending ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : "Publikasikan Artikel"}
          </button>
          <a href="/blog" className="px-6 py-3 rounded-xl border border-slate-200 text-sm font-semibold text-gray-500 hover:bg-gray-50 transition-colors">
            Batal
          </a>
        </div>
      </form>
    </div>
  );
}
