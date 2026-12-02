import { createHash, randomUUID } from "node:crypto";

type Entry = { path: string; content?: string; encoding?: "utf-8" | "base64"; delete?: boolean };
type MediaRecord = { id: string; path: string; url: string; type: string; mimeType: string; size: number; sha256: string; name: string };
type StoredMedia = { id: string; url: string; type: string; mimeType: string; name?: string; size?: number };
type StoredPost = {
  id: string; caption: string; category: string; created_at: string; published_at: string;
  handle: string; display_name: string; reactions_count: number; comments_count: number;
  media: StoredMedia[];
};
type PostIndexEntry = { id: string; path: string; createdAt: string };
type PostIndex = { version: number; updatedAt: string | null; posts: PostIndexEntry[] };
type GithubContentFile = { encoding?: string; content?: string };
type GithubRef = { object: { sha: string } };
type GithubCommitData = { tree: { sha: string } };
type GithubBlob = { sha: string };
type GithubCreatedCommit = { sha: string };
type GithubTreeEntry = { path: string; mode: "100644"; type: "blob"; sha: string | null };

const API = "https://api.github.com";
const API_VERSION = "2022-11-28";

function config(write = false) {
  const repository = process.env.ARL_DATABASE_REPOSITORY || "razzaqinspires/arl-database";
  const [owner, name] = repository.split("/");
  const branch = process.env.ARL_DATABASE_BRANCH || "main";
  const token = process.env.ARL_DATABASE_TOKEN;
  if (!owner || !name) throw new Error("ARL_DATABASE_REPOSITORY harus berformat owner/repository.");
  if (write && !token) throw new Error("ARL_DATABASE_TOKEN belum dikonfigurasi di Vercel. Tambahkan fine-grained token dengan Contents read/write pada arl-database.");
  return { owner, name, branch, token };
}

async function request(path: string, init: RequestInit = {}, write = false): Promise<unknown> {
  const c = config(write);
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/vnd.github+json");
  headers.set("X-GitHub-Api-Version", API_VERSION);
  if (c.token) headers.set("Authorization", "Bearer " + c.token);
  if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  const response = await fetch(API + "/repos/" + c.owner + "/" + c.name + path, {
    ...init, headers, cache: "no-store",
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error("GitHub API " + response.status + ": " + detail.slice(0, 350));
  }
  if (response.status === 204) return null;
  return response.json() as Promise<unknown>;
}

function encodePath(path: string) {
  return path.split("/").map(encodeURIComponent).join("/");
}

export async function readRepositoryFile(path: string): Promise<string | null> {
  const { branch } = config();
  try {
    const data = await request("/contents/" + encodePath(path) + "?ref=" + encodeURIComponent(branch)) as GithubContentFile;
    if (data.encoding !== "base64" || typeof data.content !== "string") return null;
    return Buffer.from(data.content.replace(/\s/g, ""), "base64").toString("utf8");
  } catch (error) {
    if (String(error).includes("GitHub API 404")) return null;
    throw error;
  }
}

async function commitEntries(entries: Entry[], message: string) {
  const c = config(true);
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const ref = await request("/git/ref/heads/" + encodeURIComponent(c.branch)) as GithubRef;
    const parentSha = ref.object.sha;
    const parent = await request("/git/commits/" + parentSha) as GithubCommitData;
    const treeEntries: GithubTreeEntry[] = [];
    for (const entry of entries) {
      if (entry.delete) {
        treeEntries.push({ path: entry.path, mode: "100644", type: "blob", sha: null });
      } else {
        const blob = await request("/git/blobs", {
          method: "POST",
          body: JSON.stringify({ content: entry.content || "", encoding: entry.encoding || "utf-8" }),
        }, true) as GithubBlob;
        treeEntries.push({ path: entry.path, mode: "100644", type: "blob", sha: blob.sha });
      }
    }
    const tree = await request("/git/trees", {
      method: "POST",
      body: JSON.stringify({ base_tree: parent.tree.sha, tree: treeEntries }),
    }, true) as GithubBlob;
    const commit = await request("/git/commits", {
      method: "POST",
      body: JSON.stringify({ message, tree: tree.sha, parents: [parentSha] }),
    }, true) as GithubCreatedCommit;
    try {
      await request("/git/refs/heads/" + encodeURIComponent(c.branch), {
        method: "PATCH",
        body: JSON.stringify({ sha: commit.sha, force: false }),
      }, true);
      return commit.sha;
    } catch (error) {
      if (attempt === 2 || !/GitHub API (409|422)/.test(String(error))) throw error;
    }
  }
  throw new Error("Tidak dapat memperbarui branch database setelah tiga percobaan.");
}

export async function saveStagedMedia(file: File, buffer: Buffer, extension: string): Promise<MediaRecord> {
  const c = config(true);
  const id = randomUUID();
  const now = new Date();
  const folder = now.toISOString().slice(0, 7).replace("-", "/");
  const path = "media/" + folder + "/" + id + "." + extension;
  const record: MediaRecord = {
    id, path,
    url: "https://raw.githubusercontent.com/" + c.owner + "/" + c.name + "/" + encodeURIComponent(c.branch) + "/" + path,
    type: file.type.startsWith("image/") ? "image" : file.type.startsWith("video/") ? "video" : "audio",
    mimeType: file.type, size: buffer.length,
    sha256: createHash("sha256").update(buffer).digest("hex"),
    name: file.name.slice(0, 180),
  };
  const manifestPath = "staged-media/" + id + ".json";
  await commitEntries([
    { path, content: buffer.toString("base64"), encoding: "base64" },
    { path: manifestPath, content: JSON.stringify(record, null, 2) + "\n" },
  ], "media: upload asset " + id);
  return record;
}

export async function publishPost(input: { caption: string; category: string; mediaIds: string[] }) {
  const records: MediaRecord[] = [];
  for (const id of input.mediaIds) {
    if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error("ID media tidak valid.");
    const raw = await readRepositoryFile("staged-media/" + id + ".json");
    if (!raw) throw new Error("Media " + id + " tidak ditemukan di repository database.");
    const record = JSON.parse(raw) as MediaRecord;
    if (record.id !== id || !record.path.startsWith("media/")) throw new Error("Metadata media tidak valid.");
    records.push(record);
  }

  const now = new Date();
  const id = randomUUID();
  const folder = now.toISOString().slice(0, 7).replace("-", "/");
  const path = "posts/" + folder + "/" + id + "/post.json";
  const media: StoredMedia[] = records.map(({ id: mediaId, url, type, mimeType, size, name }) => ({
    id: mediaId, url, type, mimeType, size, name,
  }));
  const creatorProfile = await getCreatorProfile();
  const post: StoredPost = {
    id,
    caption: input.caption,
    category: input.category,
    created_at: now.toISOString(),
    published_at: now.toISOString(),
    handle: creatorProfile.handle,
    display_name: creatorProfile.displayName,
    reactions_count: 0,
    comments_count: 0,
    media,
  };

  const indexRaw = await readRepositoryFile("index/posts.json");
  const parsed = indexRaw ? JSON.parse(indexRaw) as Partial<PostIndex> : {};
  const posts: PostIndexEntry[] = Array.isArray(parsed.posts) ? parsed.posts : [];
  const nextIndex: PostIndex = {
    version: 1,
    updatedAt: now.toISOString(),
    posts: [{ id, path, createdAt: now.toISOString() }, ...posts.filter((item) => item.id !== id)].slice(0, 500),
  };
  const entries: Entry[] = [
    { path, content: JSON.stringify(post, null, 2) + "\n" },
    { path: "index/posts.json", content: JSON.stringify(nextIndex, null, 2) + "\n" },
    ...input.mediaIds.map((mediaId) => ({ path: "staged-media/" + mediaId + ".json", delete: true })),
  ];
  await commitEntries(entries, "post: publish " + id);
  return post;
}

export async function listPublicPosts(limit = 30): Promise<StoredPost[]> {
  const raw = await readRepositoryFile("index/posts.json");
  if (!raw) return [];
  const parsed = JSON.parse(raw) as Partial<PostIndex>;
  const records = Array.isArray(parsed.posts) ? parsed.posts.slice(0, limit) : [];
  const posts: StoredPost[] = [];
  for (const item of records) {
    if (!item || typeof item.path !== "string" || !item.path.startsWith("posts/")) continue;
    const data = await readRepositoryFile(item.path);
    if (!data) continue;
    try {
      const post = JSON.parse(data) as StoredPost;
      if (post.id && post.published_at) posts.push(post);
    } catch {
      // Skip malformed records; canonical files remain available for repair.
    }
  }
  return posts;
}

export function databaseConfigured() {
  return Boolean(process.env.ARL_DATABASE_REPOSITORY || "razzaqinspires/arl-database");
}

export type CreatorProfile = {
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

export const DEFAULT_CREATOR_PROFILE: CreatorProfile = {
  displayName: "ARVEN",
  handle: "arvenjiho",
  bio: "Membangun produk digital, eksperimen AI, dan pengalaman kreatif.",
  role: "Creative Technologist · Founder",
  location: "Indonesia",
  website: "",
  joinedAt: "December 2026",
  avatarUrl: "",
  coverUrl: "",
  coverTheme: "aurora",
};

export async function getCreatorProfile(): Promise<CreatorProfile> {
  const raw = await readRepositoryFile("profiles/arvenjiho/profile.json");
  if (!raw) return DEFAULT_CREATOR_PROFILE;
  try {
    return { ...DEFAULT_CREATOR_PROFILE, ...(JSON.parse(raw) as Partial<CreatorProfile>) };
  } catch {
    return DEFAULT_CREATOR_PROFILE;
  }
}

export async function updateCreatorProfile(input: CreatorProfile): Promise<CreatorProfile> {
  const profile: CreatorProfile = {
    displayName: input.displayName.trim().slice(0, 60),
    handle: input.handle.trim().replace(/[^a-zA-Z0-9_.]/g, "").slice(0, 30),
    bio: input.bio.trim().slice(0, 240),
    role: input.role.trim().slice(0, 80),
    location: input.location.trim().slice(0, 80),
    website: input.website.trim().slice(0, 180),
    joinedAt: input.joinedAt || DEFAULT_CREATOR_PROFILE.joinedAt,
    avatarUrl: input.avatarUrl || "",
    coverUrl: input.coverUrl || "",
    coverTheme: ["aurora", "botanical", "nocturne", "paper"].includes(input.coverTheme) ? input.coverTheme : "aurora",
  };
  if (!profile.displayName || !profile.handle) throw new Error("Nama tampilan dan username wajib diisi.");
  await commitEntries([
    { path: "profiles/arvenjiho/profile.json", content: JSON.stringify(profile, null, 2) + "\n" },
  ], "profile: update ARVEN creator profile");
  return profile;
}

export async function saveProfileAsset(file: File, buffer: Buffer, extension: string, kind: "avatar" | "cover") {
  const c = config(true);
  const id = randomUUID();
  const path = "profiles/arvenjiho/" + kind + "/" + id + "." + extension;
  const record = {
    id, path,
    url: "https://raw.githubusercontent.com/" + c.owner + "/" + c.name + "/" + encodeURIComponent(c.branch) + "/" + path,
    type: "image",
    mimeType: file.type,
    size: buffer.length,
    sha256: createHash("sha256").update(buffer).digest("hex"),
    name: file.name.slice(0, 180),
  };
  await commitEntries([{ path, content: buffer.toString("base64"), encoding: "base64" }], "profile: upload " + kind + " asset " + id);
  return record;
}

type StoredStory = {
  id: string; caption: string; created_at: string; expires_at: string;
  handle: string; display_name: string; media: StoredMedia[];
};
type StoryIndexEntry = { id: string; path: string; createdAt: string; expiresAt: string };
type StoryIndex = { version: number; updatedAt: string | null; stories: StoryIndexEntry[] };

export async function publishStory(input: { mediaId: string; caption: string }) {
  if (!/^[0-9a-f-]{36}$/i.test(input.mediaId)) throw new Error("ID media story tidak valid.");
  const raw = await readRepositoryFile("staged-media/" + input.mediaId + ".json");
  if (!raw) throw new Error("Media story tidak ditemukan di repository database.");
  const record = JSON.parse(raw) as MediaRecord;
  if (record.id !== input.mediaId || record.type !== "image" || !record.path.startsWith("media/")) {
    throw new Error("Story hanya menerima satu gambar yang tervalidasi.");
  }
  const now = new Date();
  const expires = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const id = randomUUID();
  const folder = now.toISOString().slice(0, 7).replace("-", "/");
  const path = "stories/" + folder + "/" + id + "/story.json";
  const c = config();
  const creatorProfile = await getCreatorProfile();
  const story: StoredStory = {
    id,
    caption: input.caption.trim().slice(0, 180),
    created_at: now.toISOString(),
    expires_at: expires.toISOString(),
    handle: creatorProfile.handle,
    display_name: creatorProfile.displayName,
    media: [{
      id: record.id,
      url: "https://raw.githubusercontent.com/" + c.owner + "/" + c.name + "/" + encodeURIComponent(c.branch) + "/" + record.path,
      type: "image",
      mimeType: record.mimeType,
      name: record.name,
    }],
  };
  const rawIndex = await readRepositoryFile("index/stories.json");
  const parsed = rawIndex ? JSON.parse(rawIndex) as Partial<StoryIndex> : {};
  const previous = Array.isArray(parsed.stories) ? parsed.stories : [];
  const index: StoryIndex = {
    version: 1,
    updatedAt: now.toISOString(),
    stories: [{ id, path, createdAt: now.toISOString(), expiresAt: expires.toISOString() }, ...previous.filter((item) => Date.parse(item.expiresAt) > now.getTime())].slice(0, 200),
  };
  await commitEntries([
    { path, content: JSON.stringify(story, null, 2) + "\n" },
    { path: "index/stories.json", content: JSON.stringify(index, null, 2) + "\n" },
    { path: "staged-media/" + input.mediaId + ".json", delete: true },
  ], "story: publish 24h story " + id);
  return story;
}

export async function listPublicStories(limit = 30): Promise<StoredStory[]> {
  const raw = await readRepositoryFile("index/stories.json");
  if (!raw) return [];
  const parsed = JSON.parse(raw) as Partial<StoryIndex>;
  const now = Date.now();
  const entries = Array.isArray(parsed.stories) ? parsed.stories.filter((item) => Date.parse(item.expiresAt) > now).slice(0, limit) : [];
  const stories: StoredStory[] = [];
  for (const item of entries) {
    if (!item || typeof item.path !== "string" || !item.path.startsWith("stories/")) continue;
    const data = await readRepositoryFile(item.path);
    if (!data) continue;
    try {
      const story = JSON.parse(data) as StoredStory;
      if (story.id && Date.parse(story.expires_at) > now && story.media?.length) stories.push(story);
    } catch {
      // Ignore malformed records and keep the rest of the index available.
    }
  }
  return stories;
}
