import "server-only";
import { count, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { POSTS_PER_PAGE } from "./site";

const newestFirst = [desc(posts.createdAt), desc(posts.id)];

export function getLatestPosts(limit: number) {
  return db.select().from(posts).orderBy(...newestFirst).limit(limit);
}

export async function getPostsPage(page: number) {
  const [rows, [{ total }]] = await Promise.all([
    db
      .select()
      .from(posts)
      .orderBy(...newestFirst)
      .limit(POSTS_PER_PAGE)
      .offset((page - 1) * POSTS_PER_PAGE),
    db.select({ total: count() }).from(posts),
  ]);
  return { posts: rows, totalPages: Math.max(1, Math.ceil(total / POSTS_PER_PAGE)) };
}

export function parsePostId(value: unknown): number | null {
  const text = String(value ?? "");
  // Nine digits keeps the value inside Postgres' integer range.
  return /^[1-9]\d{0,8}$/.test(text) ? Number(text) : null;
}

export async function getPost(rawId: string) {
  const id = parsePostId(rawId);
  if (id === null) return null;
  const [post] = await db.select().from(posts).where(eq(posts.id, id));
  return post ?? null;
}

export function formatDate(date: Date) {
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "America/New_York",
  });
}

export function excerpt(content: string, max = 180) {
  const text = content.replace(/\s+/g, " ").trim();
  return text.length > max ? `${text.slice(0, max).replace(/\s\S*$/, "")}…` : text;
}
