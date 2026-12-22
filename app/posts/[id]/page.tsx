import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { isOwner } from "@/lib/auth";
import { excerpt, formatDate, getPost } from "@/lib/posts";
import DeleteButton from "../DeleteButton";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };
const loadPost = cache(getPost);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await loadPost((await params).id);
  return post ? { title: post.title, description: excerpt(post.content, 155) } : { title: "Post not found" };
}

export default async function PostPage({ params }: Props) {
  const { id } = await params;
  const [post, owner] = await Promise.all([loadPost(id), isOwner()]);
  if (!post) notFound();

  return (
    <article className="shell page article">
      <Link href="/posts">All posts</Link>
      <h1>{post.title}</h1>
      <time dateTime={post.createdAt.toISOString()}>{formatDate(post.createdAt)}</time>
      <div className="prose">
        {post.content.split(/\n\s*\n/).map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
      {owner && (
        <div className="owner-tools">
          <Link href={`/posts/${post.id}/edit`}>Edit</Link>
          <DeleteButton id={post.id} title={post.title} />
        </div>
      )}
    </article>
  );
}
