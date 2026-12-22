"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { isOwner } from "@/lib/auth";
import { parsePostId } from "@/lib/posts";

const TITLE_MAX = 160;
const CONTENT_MAX = 50_000;

export type PostFormState = {
  error?: string;
  publishedId?: number;
  values: { title: string; content: string };
};

function readForm(formData: FormData) {
  const values = {
    title: String(formData.get("title") ?? "").trim(),
    content: String(formData.get("content") ?? "").replace(/\r\n/g, "\n").trim(),
  };
  let error: string | undefined;
  if (!values.title) error = "Add a title.";
  else if (values.title.length > TITLE_MAX) error = `Keep the title under ${TITLE_MAX} characters.`;
  else if (!values.content) error = "Write something in the post before publishing.";
  else if (values.content.length > CONTENT_MAX) error = "This post is too long. Split it into two.";
  return { values, error };
}

const SIGNED_OUT = "You've been signed out. Copy your text, sign in again, then publish.";
const SAVE_FAILED = "The post couldn't be saved. Your text is still here, so try again.";

export async function savePost(_previous: PostFormState, formData: FormData): Promise<PostFormState> {
  const { values, error } = readForm(formData);
  if (!(await isOwner())) return { values, error: SIGNED_OUT };
  if (error) return { values, error };

  const rawId = formData.get("id");
  let savedId: number;

  try {
    if (rawId === null) {
      const [created] = await db.insert(posts).values(values).returning({ id: posts.id });
      savedId = created.id;
    } else {
      const id = parsePostId(rawId);
      const [updated] =
        id === null
          ? []
          : await db
              .update(posts)
              .set({ ...values, updatedAt: new Date() })
              .where(eq(posts.id, id))
              .returning({ id: posts.id });
      if (!updated) return { values, error: "This post no longer exists." };
      savedId = updated.id;
    }
  } catch (cause) {
    console.error("Saving post failed", cause);
    return { values, error: SAVE_FAILED };
  }

  revalidatePath("/", "layout");
  if (rawId !== null) redirect(`/posts/${savedId}`);
  return { publishedId: savedId, values: { title: "", content: "" } };
}

export async function deletePost(formData: FormData) {
  if (!(await isOwner())) redirect("/admin");
  const id = parsePostId(formData.get("id"));
  if (id !== null) await db.delete(posts).where(eq(posts.id, id));
  revalidatePath("/", "layout");
  redirect("/posts");
}
