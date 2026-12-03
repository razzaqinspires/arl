"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";

export type ProfileData = {
  displayName: string;
  handle: string;
  bio: string;
  role: string;
  location: string;
  website: string;
  joinedAt: string;
  avatarUrl: string;
  coverUrl: string;
  coverTheme: string;
};
export type ProfilePost = {
  id: string;
  caption: string;
  category: string;
  created_at: string;
  published_at?: string;
  handle: string;
  display_name: string;
  media: { id: string; url: string; type: string; mimeType: string; name?: string }[];
};
type ProfileStats = { works: number; followers: number; following: number; impact: number };
type Props = {
  profile: ProfileData;
  posts: ProfilePost[];
  stats: ProfileStats;
  creator: boolean;
  onClose: () => void;
  onSave: (profile: ProfileData) => Promise<void>;
  onNeedLogin: () => void;
  onOpenPost: () => void;
};
const COVER_PRESETS = [
  { id: "aurora", name: "Aurora", background: "linear-gradient(120deg,#17233e,#344b66 52%,#9b765d)" },
  { id: "botanical", name: "Botanical", background: "radial-gradient(circle at 72% 18%,#a8b69a 0 8%,transparent 9%),linear-gradient(120deg,#26382e,#526b54 54%,#c0a27a)" },
  { id: "nocturne", name: "Nocturne", background: "radial-gradient(circle at 75% 28%,#b99a68 0 2%,transparent 2.5%),linear-gradient(125deg,#111827,#28284b 55%,#58465e)" },
  { id: "paper", name: "Paper", background: "repeating-linear-gradient(135deg,#e5ddca 0 2px,#d2c7b0 2px 4px)" },
];
const SUGGESTED = [
  { id: "nadia", name: "Nadia A.", handle: "nadia.creates", role: "Visual storyteller", initials: "NA" },
  { id: "raka", name: "Raka Studio", handle: "raka.builds", role: "Creative developer", initials: "RS" },
  { id: "luna", name: "Luna Works", handle: "luna.works", role: "Motion designer", initials: "LW" },
];
function Mark({ name }: { name: string }) {
  return <span className="ps-mark">{name.trim().split(/\s+/).slice(0,2).map((part) => part[0]?.toUpperCase() || "").join("") || "AR"}</span>;
}
function Photo({ src, name, className = "" }: { src: string; name: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  return src && !failed
    ? <img className={className} src={src} alt={name} onError={() => setFailed(true)} />
    : <Mark name={name} />;
}
function SvgIcon({ type }: { type: "camera" | "close" | "image" | "link" | "clock" | "grid" | "users" | "arrow" | "upload" | "check" }) {
  const paths = {
    camera: <><path d="M4 7h3l1.5-2h7L17 7h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="3"/></>,
    close: <path d="m6 6 12 12M18 6 6 18"/>,
    image: <><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.4"/><path d="m4 17 5-5 3 3 3-4 5 6"/></>,
    link: <><path d="M10 13.5a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.7 1.7"/><path d="M14 10.5a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 19.2l1.7-1.7"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
    users: <><circle cx="9" cy="8" r="3"/><path d="M3 20c.3-3.1 2.3-5 6-5s5.7 1.9 6 5M16 5.5a3 3 0 0 1 0 5.8M17 15c2.3.4 3.6 2 4 4.5"/></>,
    arrow: <path d="M5 12h14m-6-6 6 6-6 6"/>,
    upload: <><path d="M12 16V4m-4 4 4-4 4 4"/><path d="M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
  };
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">{paths[type]}</svg>;
}
function dateLabel(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Recently" : date.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}
export function ProfileStudio({ profile, posts, stats, creator, onClose, onSave, onNeedLogin, onOpenPost }: Props) {
  const [tab, setTab] = useState<"posts" | "gallery" | "connections">("posts");
  const [draft, setDraft] = useState(profile);
  const [editing, setEditing] = useState(false);
  const [coverPicker, setCoverPicker] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [lightbox, setLightbox] = useState<string | null>(null);
  const [following, setFollowing] = useState<Set<string>>(new Set());
  const avatarRef = useRef<HTMLInputElement>(null);
  const coverRef = useRef<HTMLInputElement>(null);
  const ownPosts = useMemo(() => posts.filter((post) => post.handle === profile.handle), [posts, profile.handle]);
  const gallery = useMemo(() => ownPosts.flatMap((post) => post.media.filter((media) => media.type === "image").map((media) => ({ id: media.id, url: media.url, caption: post.caption, category: post.category }))), [ownPosts]);
  const cover = COVER_PRESETS.find((item) => item.id === profile.coverTheme)?.background || COVER_PRESETS[0].background;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") { if (lightbox) setLightbox(null); else if (editing) setEditing(false); else if (coverPicker) setCoverPicker(false); else onClose(); } };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightbox, editing, coverPicker, onClose]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("arl:profile-following");
      if (raw) {
        const values = JSON.parse(raw) as string[];
        if (Array.isArray(values)) setFollowing(new Set(values));
      }
    } catch { /* Ignore malformed local UI state. */ }
  }, []);

  const save = async (next: ProfileData) => {
    if (!creator) { onNeedLogin(); return; }
    setBusy(true);
    try {
      await onSave(next);
      setDraft(next);
      setEditing(false);
      setNotice("Profil berhasil disimpan.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Profil gagal disimpan.");
    } finally { setBusy(false); }
  };

  const upload = async (file: File, kind: "avatar" | "cover") => {
    if (!creator) { onNeedLogin(); return; }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 4 * 1024 * 1024) {
      setNotice("Pilih JPG, PNG, atau WebP maksimal 4 MB.");
      return;
    }
    setBusy(true);
    setNotice("Mengunggah aset ke GitHub database…");
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("kind", kind);
      const response = await fetch("/api/profile/media", { method: "POST", body: form });
      const data = await response.json() as { asset?: { url: string }; error?: string };
      if (!response.ok || !data.asset?.url) throw new Error(data.error || "Upload aset gagal.");
      const next = { ...profile, [kind === "avatar" ? "avatarUrl" : "coverUrl"]: data.asset.url };
      await onSave(next);
      setNotice(kind === "avatar" ? "Foto profil telah diperbarui." : "Sampul profil telah diperbarui.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Upload aset gagal.");
    } finally { setBusy(false); }
  };

  const toggleFollow = (id: string) => {
    setFollowing((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id); else next.add(id);
      try { localStorage.setItem("arl:profile-following", JSON.stringify([...next])); } catch { /* Local display state only. */ }
      return next;
    });
  };

  return <div className="profile-studio-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="profile-studio-modal" role="dialog" aria-modal="true" aria-label="ARL Profile Studio">
      <button className="profile-studio-close" onClick={onClose} aria-label="Tutup profil"><SvgIcon type="close"/></button>
      <header className="profile-studio-cover" style={{ backgroundImage: profile.coverUrl ? "url(" + JSON.stringify(profile.coverUrl) + ")" : cover }}>
        <span>ARL / CREATOR PROFILE</span>
        <button onClick={() => setCoverPicker((value) => !value)}><SvgIcon type="image"/> Set Sampul</button>
        {coverPicker && <div className="profile-cover-picker">
          <b>Pilih tema sampul</b>
          <div className="profile-cover-presets">{COVER_PRESETS.map((preset) => <button key={preset.id} style={{ background: preset.background }} onClick={() => { setCoverPicker(false); void save({ ...profile, coverTheme: preset.id, coverUrl: "" }); }}><span>{preset.name}</span></button>)}</div>
          <button className="profile-cover-upload" onClick={() => { if (!creator) { onNeedLogin(); return; } coverRef.current?.click(); }}>Upload sampul kustom <SvgIcon type="upload"/></button>
          <input ref={coverRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(event) => { const file = event.target.files?.[0]; if (file) void upload(file, "cover"); event.target.value = ""; }}/>
        </div>}
      </header>

      <div className="profile-studio-identity">
        <div className="profile-studio-avatar">
          <Photo src={profile.avatarUrl} name={profile.displayName}/>
          <button aria-label="Ubah foto profil" onClick={() => { if (!creator) { onNeedLogin(); return; } avatarRef.current?.click(); }}><SvgIcon type="camera"/></button>
          <input ref={avatarRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(event) => { const file = event.target.files?.[0]; if (file) void upload(file, "avatar"); event.target.value = ""; }}/>
        </div>
        <div className="profile-studio-info">
          <div className="profile-display-name"><h2>{profile.displayName}</h2><img src="/arl-founder-badge.svg" alt="Founder ARL"/></div>
          <p className="profile-handle">@{profile.handle}</p>
          <p className="profile-role">{profile.role} · {profile.location}</p>
          <p className="profile-bio">{profile.bio}</p>
          <div className="profile-meta">{profile.website && <a href={profile.website.startsWith("http") ? profile.website : "https://" + profile.website} target="_blank" rel="noreferrer"><SvgIcon type="link"/>{profile.website}</a>}<span><SvgIcon type="clock"/> Joined {profile.joinedAt}</span></div>
        </div>
        <button className="profile-edit-trigger" onClick={() => { if (!creator) { onNeedLogin(); return; } setDraft(profile); setEditing(true); }}>Edit Info Profil</button>
      </div>

      <div className="profile-studio-stats">
        <button onClick={() => setTab("posts")}><b>{stats.works}</b><small>Postingan</small></button>
        <button onClick={() => setTab("posts")}><b>{stats.impact}</b><small>Impact</small></button>
        <button onClick={() => setTab("connections")}><b>{stats.followers}</b><small>Followers</small></button>
        <button onClick={() => setTab("connections")}><b>{stats.following + following.size}</b><small>Following</small></button>
        <button onClick={() => setTab("gallery")}><b>{gallery.length}</b><small>My Canvas</small></button>
      </div>

      <nav className="profile-studio-tabs">
        <button className={tab === "posts" ? "active" : ""} onClick={() => setTab("posts")}><SvgIcon type="grid"/> Postingan & Aktivitas</button>
        <button className={tab === "gallery" ? "active" : ""} onClick={() => setTab("gallery")}><SvgIcon type="image"/> Galeri & My Canvas</button>
        <button className={tab === "connections" ? "active" : ""} onClick={() => setTab("connections")}><SvgIcon type="users"/> Pengikut & Koneksi</button>
      </nav>

      <div className="profile-studio-content">
        {tab === "posts" && <>
          <div className="profile-content-heading"><div><b>Postingan & Aktivitas</b><small>Publikasi dari @{profile.handle}</small></div><button onClick={onOpenPost}>＋ Buat Postingan</button></div>
          {ownPosts.length === 0 ? <div className="profile-empty"><b>Belum ada postingan.</b><span>Konten yang diterbitkan melalui ARL akan tercatat di sini.</span></div> : <div className="profile-post-list">{ownPosts.map((post) => <button key={post.id} onClick={onOpenPost}><span>{post.category}</span><b>{post.caption || "Post media"}</b><small>{dateLabel(post.published_at || post.created_at)}</small></button>)}</div>}
        </>}
        {tab === "gallery" && <>
          <div className="profile-content-heading"><div><b>Gallery & My Canvas</b><small>Media visual dari publikasi ARL</small></div><span>{gallery.length} ASSETS</span></div>
          {gallery.length === 0 ? <div className="profile-empty"><b>Galeri belum berisi media.</b><span>Foto yang diterbitkan akan muncul sebagai grid portofolio.</span></div> : <div className="profile-gallery">{gallery.map((item) => <button key={item.id} onClick={() => setLightbox(item.url)}><Photo src={item.url} name={item.caption || "Karya visual ARL"}/> <span>{item.category}</span></button>)}</div>}
        </>}
        {tab === "connections" && <>
          <div className="profile-content-heading"><div><b>Pengikut & Koneksi</b><small>Daftar kreator rekomendasi</small></div><span>{following.size} FOLLOWING</span></div>
          <div className="profile-connections">{SUGGESTED.map((person) => <div key={person.id}><Mark name={person.initials}/><span><b>{person.name}</b><small>@{person.handle} · {person.role}</small></span><button className={following.has(person.id) ? "following" : ""} onClick={() => toggleFollow(person.id)}>{following.has(person.id) ? "Following" : "Follow"}</button></div>)}</div>
          <p className="profile-local-note">Status Follow pada tahap ini tersimpan di browser ini. Sinkronisasi social graph lintas akun memerlukan layanan backend multi-pengguna.</p>
        </>}
      </div>
      {notice && <div className="profile-studio-notice" role="status">{notice}</div>}
    </section>

    {editing && <div className="profile-edit-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditing(false); }}>
      <form className="profile-edit-modal" onSubmit={(event: FormEvent<HTMLFormElement>) => { event.preventDefault(); void save(draft); }}>
        <div className="profile-edit-title"><div><span>PROFILE SETTINGS</span><h2>Edit Info Profil</h2></div><button type="button" onClick={() => setEditing(false)}>×</button></div>
        <label>Nama tampilan<input required maxLength={60} value={draft.displayName} onChange={(event) => setDraft({ ...draft, displayName: event.target.value })}/></label>
        <label>Username<input required maxLength={30} value={draft.handle} onChange={(event) => setDraft({ ...draft, handle: event.target.value.replace(/[^a-zA-Z0-9_.]/g, "") })}/></label>
        <label>Bio<textarea maxLength={240} value={draft.bio} onChange={(event) => setDraft({ ...draft, bio: event.target.value })}/></label>
        <label>Role / Spesialisasi<input maxLength={80} value={draft.role} onChange={(event) => setDraft({ ...draft, role: event.target.value })}/></label>
        <label>Lokasi<input maxLength={80} value={draft.location} onChange={(event) => setDraft({ ...draft, location: event.target.value })}/></label>
        <label>Website<input maxLength={180} value={draft.website} placeholder="https://…" onChange={(event) => setDraft({ ...draft, website: event.target.value })}/></label>
        <div className="profile-edit-actions"><button type="button" onClick={() => setEditing(false)}>Batal</button><button type="submit" disabled={busy}>{busy ? "Menyimpan…" : "Simpan Profil"}</button></div>
      </form>
    </div>}

    {lightbox && <div className="profile-lightbox" onClick={() => setLightbox(null)}><button onClick={() => setLightbox(null)}>×</button><img src={lightbox} alt="Pratinjau karya"/></div>}
  </div>;
}
