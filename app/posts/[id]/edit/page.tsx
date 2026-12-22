import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { isOwner } from "@/lib/auth";
import { getPost } from "@/lib/posts";
import PostForm from "../../PostForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Edit post", robots: { index: false } };

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isOwner())) redirect("/admin");
  const post = await getPost((await params).id);
  if (!post) notFound();

  return (
    <div className="shell page">
      <h1 className="page-title">Edit post</h1>
      <PostForm post={{ id: post.id, title: post.title, content: post.content }} />
    </div>
  );
}
