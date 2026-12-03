"use client";

import { ChangeEvent, FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ProfileStudio, type ProfileData } from "./profile-studio";

type MediaItem = { id: string; url: string; type: string; mimeType: string };
type Post = {
  id: string; caption: string; category: string; created_at: string; published_at?: string;
  handle: string; display_name: string; reactions_count: number; comments_count: number; media: MediaItem[];
};
type DraftMedia = { file: File; preview: string };
type Story = { id: string; caption: string; created_at: string; expires_at: string; handle: string; display_name: string; media: { id: string; url: string; type: string; mimeType: string }[] };
type LocalComment = { id: string; body: string; createdAt: number };
type Stats = { works: number; followers: number; following: number };
const CATEGORIES = ["Semua", "Karya Visual", "Catatan Ide", "Eksperimen UI", "Audio", "Video", "Fotografi", "Cerita"];
const EMPTY_STATS: Stats = { works: 0, followers: 0, following: 0 };

function ARLIcon({ name, size = 16 }: { name: string; size?: number }) {
  return <svg className="arl-svg-icon" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><use href={"/arl-icons.svg#" + name}/></svg>;
}
function CaptionText({ text }: { text: string }) {
  const parts = text.split(/(#[\\p{L}\\p{N}_]+)/gu);
  return <p className="post-caption">{parts.map((part, index) => part.startsWith("#") ? <span className="post-hashtag" key={index}>{part}</span> : part)}</p>;
}
function timeLabel(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "baru saja";
  const elapsed = Math.max(0, Date.now() - date.getTime());
  const minutes = Math.floor(elapsed / 60000);
  if (minutes < 1) return "baru saja";
  if (minutes < 60) return minutes + " menit lalu";
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours + " jam lalu";
  return Math.floor(hours / 24) + " hari lalu";
}
function count(value: number) {
  return new Intl.NumberFormat("id-ID", { notation: value >= 10000 ? "compact" : "standard", maximumFractionDigits: 1 }).format(value);
}
function profileCoverBackground(theme: string) {
  const themes: Record<string, string> = {
    aurora: "linear-gradient(120deg,#17233e 0%,#344b66 48%,#9b765d 100%)",
    botanical: "radial-gradient(circle at 72% 18%,#a8b69a 0 8%,transparent 9%),linear-gradient(120deg,#26382e,#526b54 54%,#c0a27a)",
    nocturne: "radial-gradient(circle at 75% 28%,#b99a68 0 2%,transparent 2.5%),linear-gradient(125deg,#111827,#28284b 55%,#58465e)",
    paper: "repeating-linear-gradient(135deg,#e5ddca 0 2px,#d2c7b0 2px 4px)",
  };
  return themes[theme] || themes.aurora;
}
function profileCoverLayers(profile: ProfileData) {
  const fallback = profileCoverBackground(profile.coverTheme);
  return profile.coverUrl ? "url(" + JSON.stringify(profile.coverUrl) + "), " + fallback : fallback;
}
function profileInitials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() || "").join("") || "AR";
}

export default function ARLStudio() {
  const [view, setView] = useState<"feed" | "profile" | "bookmarks">("feed");
  const [profile, setProfile] = useState<ProfileData>({ displayName: "ARVEN", handle: "arvenjiho", bio: "Membangun produk digital, eksperimen AI, dan desain antarmuka generasi baru.", role: "Creative Technologist · Founder", location: "Indonesia", website: "", joinedAt: "December 2026", avatarUrl: "", coverUrl: "", coverTheme: "aurora" });
  const [profileOpen, setProfileOpen] = useState(false);
  const [posts, setPosts] = useState<Post[]>([]);
  const [stats, setStats] = useState<Stats>(EMPTY_STATS);
  const [databaseReady, setDatabaseReady] = useState(false);
  const [creator, setCreator] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Semua");
  const [composerOpen, setComposerOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [caption, setCaption] = useState("");
  const [postCategory, setPostCategory] = useState("Karya Visual");
  const [draftMedia, setDraftMedia] = useState<DraftMedia[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [liked, setLiked] = useState<Set<string>>(new Set());
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set());
  const [reposted, setReposted] = useState<Set<string>>(new Set());
  const [comments, setComments] = useState<Record<string, LocalComment[]>>({});
  const [commentsPost, setCommentsPost] = useState<Post | null>(null);
  const [commentDraft, setCommentDraft] = useState("");
  const [interactionHydrated, setInteractionHydrated] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [stories, setStories] = useState<Story[]>([]);
  const [storyComposerOpen, setStoryComposerOpen] = useState(false);
  const [storyViewer, setStoryViewer] = useState<Story | null>(null);
  const [storyCaption, setStoryCaption] = useState("");
  const [storyFile, setStoryFile] = useState<File | null>(null);
  const [storyPreview, setStoryPreview] = useState<string | null>(null);
  const [storyBusy, setStoryBusy] = useState(false);
  const [storyReply, setStoryReply] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  const storyInput = useRef<HTMLInputElement>(null);
  const openProfile = () => setProfileOpen(true);
  const saveProfile = async (next: ProfileData) => {
    const response = await fetch("/api/profile", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(next) });
    const data = await response.json() as { profile?: ProfileData; error?: string };
    if (!response.ok) throw new Error(data.error || "Profil gagal disimpan.");
    setProfile(data.profile || next);
    setNotice("Profil ARVEN berhasil disimpan ke GitHub database.");
  };

  const chooseStory = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!creator) { setLoginOpen(true); return; }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 4 * 1024 * 1024) {
      setNotice("Story menerima JPG, PNG, atau WebP maksimal 4 MB.");
      return;
    }
    setStoryFile(file);
    setStoryPreview(URL.createObjectURL(file));
    setStoryCaption("");
    setStoryComposerOpen(true);
  };
  const closeStoryComposer = () => {
    if (storyPreview) URL.revokeObjectURL(storyPreview);
    setStoryFile(null); setStoryPreview(null); setStoryCaption(""); setStoryComposerOpen(false);
  };
  const publishStory = async () => {
    if (!creator) { setLoginOpen(true); return; }
    if (!storyFile) return;
    setStoryBusy(true);
    try {
      const form = new FormData();
      form.append("file", storyFile);
      const uploadResponse = await fetch("/api/media/upload", { method: "POST", body: form });
      const uploadData = await uploadResponse.json() as { media?: { id: string }; error?: string };
      if (!uploadResponse.ok || !uploadData.media?.id) throw new Error(uploadData.error || "Upload gambar story gagal.");
      const response = await fetch("/api/stories", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mediaId: uploadData.media.id, caption: storyCaption }) });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error || "Story gagal dipublikasikan.");
      closeStoryComposer();
      await refresh();
      setNotice("Story ARL aktif selama 24 jam.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Story gagal dipublikasikan.");
    } finally { setStoryBusy(false); }
  };
  useEffect(() => {
    if (!storyViewer) return;
    const timer = window.setTimeout(() => setStoryViewer(null), 6000);
    return () => window.clearTimeout(timer);
  }, [storyViewer]);

  const refresh = useCallback(async () => {
    try {
      const [postsResponse, authResponse, profileResponse, storiesResponse] = await Promise.all([
        fetch("/api/posts?limit=30", { cache: "no-store" }),
        fetch("/api/auth/status", { cache: "no-store" }),
        fetch("/api/profile", { cache: "no-store" }),
        fetch("/api/stories", { cache: "no-store" }),
      ]);
      if (postsResponse.ok) {
        const data = await postsResponse.json() as { posts: Post[]; stats?: Stats; database: boolean };
        setPosts(data.posts || []);
        setStats(data.stats || { ...EMPTY_STATS, works: (data.posts || []).length });
        setDatabaseReady(Boolean(data.database));
      } else setDatabaseReady(false);
      if (authResponse.ok) {
        const data = await authResponse.json() as { creator: boolean };
        setCreator(Boolean(data.creator));
      }
      if (profileResponse.ok) {
        const data = await profileResponse.json() as { profile?: ProfileData };
        if (data.profile) setProfile(data.profile);
      }
      if (storiesResponse.ok) {
        const data = await storiesResponse.json() as { stories?: Story[] };
        setStories(data.stories || []);
      }
    } catch { setDatabaseReady(false); }
  }, []);
  useEffect(() => {
    const timer = window.setTimeout(() => { void refresh(); }, 0);
    return () => window.clearTimeout(timer);
  }, [refresh]);

  useEffect(() => {
    try {
      const read = (key: string) => {
        const raw = window.localStorage.getItem("arl:social:" + key);
        return raw ? JSON.parse(raw) as unknown : null;
      };
      const savedLikes = read("likes");
      const savedBookmarks = read("bookmarks");
      const savedReposts = read("reposts");
      const savedComments = read("comments");
      if (Array.isArray(savedLikes)) setLiked(new Set(savedLikes.filter((value): value is string => typeof value === "string")));
      if (Array.isArray(savedBookmarks)) setBookmarks(new Set(savedBookmarks.filter((value): value is string => typeof value === "string")));
      if (Array.isArray(savedReposts)) setReposted(new Set(savedReposts.filter((value): value is string => typeof value === "string")));
      if (savedComments && typeof savedComments === "object" && !Array.isArray(savedComments)) setComments(savedComments as Record<string, LocalComment[]>);
    } catch {
      // Corrupt local preference data must not prevent the feed from rendering.
    } finally {
      setInteractionHydrated(true);
    }
  }, []);
  useEffect(() => {
    if (!interactionHydrated) return;
    try {
      window.localStorage.setItem("arl:social:likes", JSON.stringify([...liked]));
      window.localStorage.setItem("arl:social:bookmarks", JSON.stringify([...bookmarks]));
      window.localStorage.setItem("arl:social:reposts", JSON.stringify([...reposted]));
      window.localStorage.setItem("arl:social:comments", JSON.stringify(comments));
    } catch {
      setNotice("Penyimpanan interaksi lokal penuh atau tidak tersedia.");
    }
  }, [interactionHydrated, liked, bookmarks, reposted, comments]);

  const visiblePosts = useMemo(() => posts.filter((post) => {
    const term = query.trim().toLowerCase();
    const found = !term || [post.caption, post.category, post.display_name, post.handle].some((item) => item.toLowerCase().includes(term));
    return found && (category === "Semua" || post.category === category) && (view !== "bookmarks" || bookmarks.has(post.id));
  }), [posts, query, category, view, bookmarks]);


  const addComment = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!commentsPost || !commentDraft.trim()) return;
    setComments((current) => ({
      ...current,
      [commentsPost.id]: [...(current[commentsPost.id] || []), { id: crypto.randomUUID(), body: commentDraft.trim(), createdAt: Date.now() }],
    }));
    setCommentDraft("");
    setNotice("Komentar disimpan di perangkat ini. Sinkronisasi komentar bersama belum aktif.");
  };
  const sharePost = async (post: Post) => {
    const url = window.location.origin + "#post-" + post.id;
    try {
      if (navigator.share) await navigator.share({ title: "ARL · " + post.display_name, text: post.caption, url });
      else if (navigator.clipboard) { await navigator.clipboard.writeText(url); setNotice("Tautan postingan disalin."); }
      else setNotice("Bagikan tautan: " + url);
    } catch {
      setNotice("Berbagi dibatalkan.");
    }
  };
  const chooseFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length + draftMedia.length > 6) { setNotice("Maksimal enam media per postingan."); return; }
    const accepted = files.filter((file) => /^(image\/(jpeg|png|webp|gif)|video\/mp4|audio\/(mpeg|wav))$/.test(file.type) && file.size <= 4 * 1024 * 1024);
    if (accepted.length !== files.length) setNotice("File harus berupa JPG, PNG, WebP, GIF, MP4, MP3, atau WAV dengan ukuran maksimal 4 MB.");
    setDraftMedia((current) => [...current, ...accepted.map((file) => ({ file, preview: URL.createObjectURL(file) }))]);
    event.target.value = "";
  };
  const removeDraft = (index: number) => setDraftMedia((current) => {
    const target = current[index];
    if (target) URL.revokeObjectURL(target.preview);
    return current.filter((_, i) => i !== index);
  });
  const clearDraft = () => {
    draftMedia.forEach((item) => URL.revokeObjectURL(item.preview));
    setDraftMedia([]); setCaption(""); setPostCategory("Karya Visual"); setUploadProgress(0);
  };
  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setCreator(false); setNotice("Sesi creator ditutup.");
  };
  const submitLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setBusy(true); setNotice("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }),
      });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error || "Login gagal.");
      setCreator(true); setLoginOpen(false); setPassword(""); setNotice("Sesi creator aktif.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Login gagal."); }
    finally { setBusy(false); }
  };
  const publish = async () => {
    if (!creator) { setLoginOpen(true); return; }
    if (!caption.trim() && draftMedia.length === 0) { setNotice("Tambahkan caption atau media."); return; }
    setBusy(true); setUploadProgress(0); setNotice("Mengunggah media ke GitHub database...");
    try {
      const mediaIds: string[] = [];
      for (let index = 0; index < draftMedia.length; index++) {
        const item = draftMedia[index];
        const form = new FormData(); form.append("file", item.file);
        const response = await fetch("/api/media/upload", { method: "POST", body: form });
        const data = await response.json() as { media?: { id: string }; error?: string };
        if (!response.ok || !data.media?.id) throw new Error(data.error || "Upload media gagal.");
        mediaIds.push(data.media.id);
        setUploadProgress(Math.round(((index + 1) / (draftMedia.length + 1)) * 90));
      }
      setUploadProgress(95);
      const response = await fetch("/api/posts", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ caption, category: postCategory, mediaIds }),
      });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error || "Publikasi gagal.");
      setUploadProgress(100);
      clearDraft(); setComposerOpen(false); setView("feed"); await refresh();
      setNotice("Post dan metadata berhasil di-commit ke arl-database.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Publikasi gagal."); }
    finally { setBusy(false); }
  };

  return (
    <div className="arl-page">
      <header className="topbar"><div className="topbar-inner">
        <button className="brand" onClick={() => setView("feed")}><span className="brand-mark"><img src="/arl-mark.svg" alt="ARL"/></span><span className="brand-copy"><strong>ARL</strong><small>ARIFI RAZZAQ LIBRARY</small></span><span className="stage-tag">SOCIAL 1.0</span></button>
        <label className="search-capsule"><span className="search-glyph">⌕</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari karya, topik, atau kreator..." /><kbd>⌘ K</kbd></label>
        <nav className="top-actions"><button className={"pill " + (view === "feed" ? "pill-active" : "")} onClick={() => setView("feed")}>Beranda</button><button className={"pill " + (view === "bookmarks" ? "pill-active" : "")} onClick={() => setView("bookmarks")}>Bookmarks</button><button className="pill" onClick={openProfile}>Profil Saya</button>{creator ? <button className="login-trigger" onClick={logout}>Keluar Creator</button> : <button className="login-trigger" onClick={() => setLoginOpen(true)}>Masuk Creator</button>}</nav>
      </div></header>

      <main className="bento-layout">
        <aside className="left-column">
          <section className="bento-card identity-card"><div className="identity-banner" style={{ backgroundImage: profileCoverLayers(profile) }}><span className="online-label"><i />{databaseReady ? "GitHub database tersambung" : "Mode pratinjau"}</span></div><div className="identity-body">
            <button className="avatar-large profile-avatar-trigger" onClick={openProfile} aria-label="Buka Profile Studio"><span>{profileInitials(profile.displayName)}</span>{profile.avatarUrl && <img src={profile.avatarUrl} alt={"Foto profil " + profile.displayName} onError={(event) => { event.currentTarget.style.display = "none"; }}/>}<span className="avatar-camera-hint"><ARLIcon name="camera"/></span></button><button type="button" className="identity-name-row profile-name-trigger" onClick={openProfile}><span><h1>{profile.displayName}</h1><p>@{profile.handle}</p></span><span className="creator-badge">Founder</span></button>
            <p className="bio">{profile.bio}</p>
            <div className="stats-strip"><div><strong>{count(stats.followers)}</strong><small>Followers</small></div><div><strong>{count(stats.following)}</strong><small>Following</small></div><div><strong>{count(stats.works)}</strong><small>Karya</small></div></div>
            <button className="primary-button profile-button" onClick={openProfile}>Buka Galeri Profil <span>↗</span></button>
          </div></section>
          <section className="bento-card topic-card"><div className="panel-heading"><h2>Radar Topik</h2><span className="radar-dot" /></div><p className="panel-subtitle">Jelajahi ruang kreatif ARL.</p><div className="topic-list">{CATEGORIES.slice(1, 6).map((item, i) => <button className="topic-item" key={item} onClick={() => { setCategory(item); setView("feed"); }}><span>{item}</span><i className={"topic-number tone-" + i}>{String(i + 1).padStart(2, "0")}</i></button>)}</div></section>
        </aside>

        <section className="center-column">
          {view !== "profile" ? <>
            <section className="bento-card moments-card"><div className="section-row"><div><h2>Stories <span className="story-duration">· 24 JAM</span></h2><small className="story-subhead">Momen singkat dari creator ARL</small></div><button className="story-create-trigger" onClick={() => creator ? storyInput.current?.click() : setLoginOpen(true)}>+ Buat Cerita</button><input ref={storyInput} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={chooseStory}/></div><div className="moments-track story-strip"><button className="story-add" onClick={() => creator ? storyInput.current?.click() : setLoginOpen(true)}><span className="story-add-avatar">+</span><b>Story Anda</b></button>{stories.map((story) => <button className="story-item" key={story.id} onClick={() => { setStoryReply(""); setStoryViewer(story); }}><span className="story-ring"><img src={story.media[0]?.url} alt={story.display_name + " story"} onError={(event) => { event.currentTarget.style.opacity = "0"; }}/></span><b>{story.display_name}</b><small>{new Date(story.expires_at).toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"})}</small></button>)}{stories.length===0 && <div className="story-empty"><span className="story-empty-icon">ARL</span><b>Belum ada cerita</b><small>Story akan tersedia selama 24 jam</small></div>}</div></section>
            <div className="feed-heading"><div><span className="eyebrow">CREATOR FEED</span><h2>Jelajahi Karya</h2><p>Catatan, karya visual, audio, dan eksperimen terbaru.</p></div><button className="filter-button" onClick={() => setCategory(category === "Semua" ? "Karya Visual" : "Semua")}>{category === "Semua" ? "Filter" : category} <span>⌄</span></button></div>
            <div className="category-scroller">{CATEGORIES.map((item) => <button key={item} onClick={() => setCategory(item)} className={"category-chip " + (category === item ? "selected" : "")}>{item}</button>)}</div>
            {notice && <div className="notice-line" role="status">{notice}</div>}
            {visiblePosts.length === 0 ? <section className="bento-card empty-feed"><span className="empty-mark">ARL</span><h3>{databaseReady ? "Belum ada karya di feed" : "ARL siap disambungkan"}</h3><p>{databaseReady ? "Postingan publik akan muncul setelah diterbitkan." : "Database GitHub belum dapat dibaca. Periksa konfigurasi repository."}</p><button className="primary-button" onClick={() => creator ? setComposerOpen(true) : setLoginOpen(true)}>{creator ? "Buat Postingan Pertama" : "Masuk Creator"} <span>→</span></button></section> : <div className="feed-stream">{visiblePosts.map((post) => <article className="bento-card post-card" key={post.id}>
              <div className="post-head"><button className="post-avatar" onClick={openProfile} aria-label={"Buka profil " + post.display_name}><span>{profileInitials(post.display_name)}</span>{profile.avatarUrl && <img src={profile.avatarUrl} alt={profile.displayName} onError={(event) => { event.currentTarget.style.display = "none"; }}/>}</button><button type="button" className="post-author" onClick={openProfile}><b>{post.display_name}</b><small>@{post.handle} · {timeLabel(post.published_at || post.created_at)}</small></button><span className="post-tag">{post.category}</span></div>
              {post.caption && <CaptionText text={post.caption}/>}
              {post.media?.length > 0 && <div className={"post-media media-" + post.media.length}>{post.media.map((media) => media.type === "video" ? <video key={media.id} controls preload="metadata" src={media.url} /> : media.type === "audio" ? <audio key={media.id} controls preload="metadata" src={media.url} /> : <div className="post-media-image" key={media.id}><img src={media.url} alt="Lampiran karya" loading="lazy" onError={(event) => { event.currentTarget.style.display = "none"; }}/><span>ARL MEDIA</span></div>)}</div>}
              <div className="post-footer"><div className="post-actions">
                <button className={"mini-action " + (liked.has(post.id) ? "liked" : "")} onClick={() => setLiked((old) => { const next = new Set(old); if (next.has(post.id)) next.delete(post.id); else next.add(post.id); return next; })}><ARLIcon name="resonance"/> {post.reactions_count + (liked.has(post.id) ? 1 : 0)} Resonance</button>
                <button className="mini-action" onClick={() => { setCommentsPost(post); setCommentDraft(""); }}><ARLIcon name="comment"/> {post.comments_count + (comments[post.id]?.length || 0)} Diskusi</button>
                <button className={"mini-action " + (reposted.has(post.id) ? "liked" : "")} onClick={() => { setReposted((old) => { const next = new Set(old); if (next.has(post.id)) next.delete(post.id); else next.add(post.id); return next; }); setNotice("Status repost disimpan pada perangkat ini."); }}><ARLIcon name="repost"/> {reposted.has(post.id) ? "Reposted" : "Repost"}</button>
                <button className={"mini-action " + (bookmarks.has(post.id) ? "liked" : "")} onClick={() => setBookmarks((old) => { const next = new Set(old); if (next.has(post.id)) next.delete(post.id); else next.add(post.id); return next; })}><ARLIcon name="bookmark"/> {bookmarks.has(post.id) ? "Tersimpan" : "Simpan"}</button>
                <button className="mini-action" onClick={() => void sharePost(post)}><ARLIcon name="share"/> Bagikan</button>
              </div><span className="published-label">Terpublikasi</span></div>
            </article>)}</div>}
          </> : <section className="bento-card profile-showcase"><div className="profile-cover" style={{ backgroundImage: profileCoverLayers(profile) }}><span>ARL / CREATOR PROFILE</span></div><div className="profile-overview"><button className="avatar-profile" onClick={openProfile} aria-label="Buka Profile Studio">{profile.avatarUrl ? <img src={profile.avatarUrl} alt={profile.displayName} onError={(event) => { event.currentTarget.style.display = "none"; }}/> : profileInitials(profile.displayName)}</button><div className="profile-details"><h2>{profile.displayName}</h2><b>@{profile.handle} · {profile.location}</b><p>{profile.bio}</p></div><span className="creator-badge">Founder</span></div><div className="profile-stat-grid"><div><strong>{count(stats.works)}</strong><small>Karya diterbitkan</small></div><div><strong>{count(stats.followers)}</strong><small>Followers</small></div><div><strong>{count(stats.following)}</strong><small>Following</small></div></div><div className="profile-gallery-head"><div><span className="eyebrow">PERSONAL ARCHIVE</span><h3>Etalase Karya & Postingan</h3></div><span>{posts.length} ITEM</span></div>{posts.length === 0 ? <div className="gallery-empty">Belum ada karya. Postingan pertama akan muncul di galeri ini.</div> : <div className="profile-gallery">{posts.map((post) => <button className="gallery-tile" key={post.id} onClick={() => setView("feed")}><span>{post.category}</span><b>{post.caption.slice(0, 72) || "Media tanpa caption"}</b></button>)}</div>}<button className="secondary-button back-button" onClick={openProfile}>Buka Profile Studio</button></section>}
        </section>

        <aside className="right-column">
          <section className="bento-card creator-room arl-trending-panel">
            <div className="room-header"><div><span className="eyebrow">COMMUNITY PULSE</span><h2>Trending Signals</h2></div><span className="room-indicator">PREVIEW</span></div>
            <p className="panel-subtitle">Topik editorial untuk eksplorasi. Angka berikut adalah contoh tampilan, bukan analytics live.</p>
            <div className="arl-trend-list">
              <button onClick={() => { setQuery("#CreativeCoding"); setCategory("Semua"); setView("feed"); }}><span><b>#CreativeCoding</b><small>Build · Design · Code</small></span><svg viewBox="0 0 70 25" aria-label="Trend preview"><path d="M2 20 13 16 24 18 35 9 46 13 57 5 68 3" fill="none" stroke="#6a8e81" strokeWidth="2" strokeLinecap="round"/></svg></button>
              <button onClick={() => { setQuery("#VisualJournal"); setCategory("Semua"); setView("feed"); }}><span><b>#VisualJournal</b><small>Art direction · Process</small></span><svg viewBox="0 0 70 25" aria-label="Trend preview"><path d="M2 19 13 18 24 12 35 15 46 7 57 9 68 3" fill="none" stroke="#8193c2" strokeWidth="2" strokeLinecap="round"/></svg></button>
              <button onClick={() => { setQuery("#IndieMakers"); setCategory("Semua"); setView("feed"); }}><span><b>#IndieMakers</b><small>Solo products · Startup</small></span><svg viewBox="0 0 70 25" aria-label="Trend preview"><path d="M2 19 13 13 24 16 35 11 46 12 57 6 68 7" fill="none" stroke="#b68d5e" strokeWidth="2" strokeLinecap="round"/></svg></button>
            </div>
          </section>
          <section className="bento-card storage-card arl-active-nodes">
            <div className="panel-heading"><h2>Active Nodes</h2><span className="vault-icon"><ARLIcon name="users"/></span></div>
            <p className="panel-subtitle">Jaringan profil akan aktif setelah sistem multi-pengguna dirilis.</p>
            <div className="arl-node-owner"><span className="arl-node-mark">AR</span><span><b>{profile.displayName}</b><small>@{profile.handle} · Profile owner</small></span><span className="arl-node-state">OWNER</span></div>
            <button className="arl-invite-node" onClick={() => setNotice("Undangan kreator akan diaktifkan saat registrasi dan social graph tersedia.")}>Invite a creator <ARLIcon name="arrow"/></button>
          </section>
          <section className="bento-card storage-card arl-spaces">
            <div className="panel-heading"><h2>Community Spaces</h2><img src="/arl-community-emblem.svg" alt="" /></div>
            <div className="arl-space-row"><span className="arl-space-glyph">01</span><span><b>Creator's Corner</b><small>Discussion room · Preview</small></span><ARLIcon name="arrow"/></div>
            <div className="arl-space-row"><span className="arl-space-glyph">02</span><span><b>Build in Public</b><small>Work in progress · Preview</small></span><ARLIcon name="arrow"/></div>
            <p className="arl-space-note">Room chat, membership, and moderation require the next community backend stage.</p>
          </section>
          <section className="bento-card storage-card">
            <div className="panel-heading"><h2>Media Vault</h2><span className="vault-icon">▤</span></div>
            <p className="panel-subtitle">File media dan metadata disimpan di GitHub.</p>
            <div className="storage-row"><span>Database</span><b className={databaseReady ? "good-state" : "wait-state"}>{databaseReady ? "Connected" : "Unavailable"}</b></div>
            <div className="storage-row"><span>Repository</span><b>arl-database</b></div>
            <div className="storage-row"><span>Format</span><b>JPG · PNG · MP4 · MP3</b></div>
            <div className="storage-foot">Maksimal 4 MB per file · 6 media per post</div>
          </section>
        </aside>
      </main>

      <div className="bottom-dock"><button onClick={() => setView("feed")}><ARLIcon name="home"/> <span>Beranda</span></button><button className="dock-upload" onClick={() => creator ? setComposerOpen(true) : setLoginOpen(true)}><ARLIcon name="plus"/> <span>Posting</span></button><button onClick={() => setView("bookmarks")}><ARLIcon name="bookmark"/> <span>Saved</span></button><button onClick={openProfile}><ARLIcon name="profile"/> <span>Profil</span></button></div>
      {composerOpen && <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget && !busy) setComposerOpen(false); }}><section className="modal-card" role="dialog" aria-modal="true"><div className="modal-heading"><div><span className="eyebrow">CREATOR STUDIO</span><h2>Studio Upload Media</h2></div><button className="close-button" onClick={() => setComposerOpen(false)} disabled={busy}>×</button></div><p className="modal-description">Setiap post dan file media akan dicatat ke repository database ARL.</p><textarea value={caption} onChange={(e) => setCaption(e.target.value)} maxLength={5000} placeholder="Ceritakan ide, karya, atau momen terbarumu..." /><div className="upload-drop" onClick={() => fileInput.current?.click()} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === "Enter") fileInput.current?.click(); }}><input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,audio/mpeg,audio/wav" multiple hidden onChange={chooseFiles} /><span className="upload-plus">＋</span><b>Pilih foto, video, atau audio</b><small>JPG, PNG, WebP, GIF, MP4, MP3, WAV · Maks. 4 MB/file</small></div>{draftMedia.length > 0 && <div className="draft-media-grid">{draftMedia.map((item, i) => <div className="draft-media-item" key={item.file.name + item.file.lastModified}>{item.file.type.startsWith("image/") ? <img src={item.preview} alt={item.file.name} /> : <div className="file-preview">{item.file.type.startsWith("video/") ? "VIDEO" : "AUDIO"}</div>}<button onClick={() => removeDraft(i)}>×</button></div>)}</div>}<div className="composer-bottom"><select value={postCategory} onChange={(e) => setPostCategory(e.target.value)} aria-label="Kategori postingan">{CATEGORIES.slice(1).map((item) => <option key={item}>{item}</option>)}</select><select className="audience-select" defaultValue="public" aria-label="Privasi audiens"><option value="public">Public</option><option value="followers" disabled>Followers Only · perlu private storage</option><option value="circle" disabled>Circle · perlu access control</option></select><span>{caption.length}/5000</span><button className="primary-button" onClick={publish} disabled={busy}>{busy ? "Memproses..." : "Publikasikan →"}</button></div><p className="audience-note">Followers Only dan Circle akan diaktifkan setelah storage private dan kontrol akses tersedia.</p>{busy && <div className="arl-upload-progress"><i style={{width: uploadProgress + "%"}}/></div>}{notice && <p className="modal-notice" role="status">{notice}</p>}</section></div>}
      {loginOpen && <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget && !busy) setLoginOpen(false); }}><form className="modal-card login-card" onSubmit={submitLogin}><div className="modal-heading"><div><span className="eyebrow">ARL OWNER ACCESS</span><h2>Masuk Creator</h2></div><button type="button" className="close-button" onClick={() => setLoginOpen(false)}>×</button></div><p className="modal-description">Sesi creator dibutuhkan untuk menerbitkan karya.</p><label className="password-label">Password creator<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required maxLength={256} placeholder="Masukkan password creator" /></label><button className="primary-button login-submit" disabled={busy}>{busy ? "Memeriksa..." : "Masuk ke Studio →"}</button>{notice && <p className="modal-notice" role="status">{notice}</p>}<small className="security-note">Password diverifikasi di server dan tidak disimpan di browser.</small></form></div>}
      {storyComposerOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !storyBusy) closeStoryComposer(); }}><section className="modal-card story-composer-modal" role="dialog" aria-modal="true"><div className="modal-heading"><div><span className="eyebrow">ARL STORIES · 24 HOURS</span><h2>Buat Cerita</h2></div><button className="close-button" onClick={closeStoryComposer} disabled={storyBusy}>×</button></div>{storyPreview && <img className="story-compose-preview" src={storyPreview} alt="Pratinjau story"/>}<textarea maxLength={180} value={storyCaption} onChange={(event) => setStoryCaption(event.target.value)} placeholder="Tambahkan cerita singkat…"/><div className="story-compose-footer"><span>{storyCaption.length}/180 · Kadaluarsa otomatis 24 jam setelah publikasi</span><button className="primary-button" onClick={() => void publishStory()} disabled={storyBusy || !storyFile}>{storyBusy ? "Mengunggah…" : "Publikasikan Story"}</button></div></section></div>}
      {storyViewer && <div className="modal-backdrop story-viewer-backdrop" onClick={() => setStoryViewer(null)}><section className="story-viewer" onClick={(event) => event.stopPropagation()} style={{backgroundImage:"linear-gradient(0deg,rgba(0,0,0,.76),transparent 48%),url(" + JSON.stringify(storyViewer.media[0]?.url || "") + ")"}}><div className="story-progress"><i/></div><button className="story-viewer-close" onClick={() => setStoryViewer(null)}>×</button><div className="story-viewer-author"><span>{storyViewer.display_name.slice(0,2)}</span><b>{storyViewer.display_name}</b><small>· {new Date(storyViewer.created_at).toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"})}</small></div><div className="story-viewer-caption">{storyViewer.caption || "A moment from the ARL creator space."}</div><div className="story-viewer-reply"><button onClick={() => setNotice("Reaksi story dikirim (demo lokal).")}>♥</button><input value={storyReply} onChange={(event) => setStoryReply(event.target.value)} placeholder="Balas cerita…"/><button onClick={() => { if (storyReply.trim()) setNotice("Balasan story belum tersinkronisasi ke server."); setStoryReply(""); }}>Kirim</button></div></section></div>}
      {commentsPost && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setCommentsPost(null); }}><section className="modal-card comments-card" role="dialog" aria-modal="true"><div className="modal-heading"><div><span className="eyebrow">POST DISCUSSION</span><h2>Diskusi</h2></div><button className="close-button" onClick={() => setCommentsPost(null)}>×</button></div><p className="comments-context">{commentsPost.caption}</p><div className="comments-local-label">LOCAL PREVIEW · BELUM TERSINKRON KE PENGGUNA LAIN</div><div className="comments-list">{(comments[commentsPost.id] || []).length === 0 ? <p>Belum ada komentar di perangkat ini.</p> : (comments[commentsPost.id] || []).map((comment) => <div key={comment.id}><span className="comment-avatar">AR</span><span><b>{profile.displayName}</b><small>{comment.body}</small></span></div>)}</div><form className="comment-form" onSubmit={addComment}><input value={commentDraft} onChange={(event) => setCommentDraft(event.target.value)} placeholder="Tulis komentar…"/><button disabled={!commentDraft.trim()}><ARLIcon name="share"/></button></form></section></div>}
      {profileOpen && <ProfileStudio profile={profile} posts={posts} stats={{ ...stats, works: stats.works || posts.length, impact: posts.reduce((total, post) => total + post.reactions_count, 0) }} creator={creator} onClose={() => setProfileOpen(false)} onSave={saveProfile} onNeedLogin={() => { setProfileOpen(false); setLoginOpen(true); }} onOpenPost={() => { setProfileOpen(false); setView("feed"); setComposerOpen(true); }} />}
      <footer className="site-footer"><img className="footer-wordmark" src="/arl-wordmark.svg" alt="ARL — Arifi Razzaq Library"/><span>© {new Date().getFullYear()} ARL — ARVEN Library</span><span>CREATIVE WORK · MEDIA ARCHIVE · SOCIAL SPACE</span></footer>
    </div>
  );
}
