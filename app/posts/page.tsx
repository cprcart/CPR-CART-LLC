import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isOwner } from "@/lib/auth";
import { excerpt, formatDate, getPostsPage } from "@/lib/posts";
import DeleteButton from "./DeleteButton";
import PostForm from "./PostForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Posts",
  description: "News and class updates from CPR Cart LLC.",
};

export default async function PostsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const requested = Number((await searchParams).page ?? 1);
  const page = Number.isInteger(requested) && requested > 0 && requested < 1_000_000 ? requested : 1;
  const [owner, { posts, totalPages }] = await Promise.all([isOwner(), getPostsPage(page)]);
  if (page > totalPages) redirect(`/posts?page=${totalPages}`);

  return (
    <div className="shell page">
      <h1 className="page-title">Posts</h1>

      {owner && (
        <section className="composer" aria-labelledby="composer-title">
          <h2 id="composer-title">Write a post</h2>
          <PostForm />
        </section>
      )}

      {posts.length === 0 ? (
        <div className="empty">
          <h2>No posts yet</h2>
          <p>
            {owner
              ? "Your first post will show up here and on the homepage."
              : "Check back for class news, or contact us with a question."}
          </p>
        </div>
      ) : (
        <ul className="post-list">
          {posts.map((post) => (
            <li key={post.id}>
              <time dateTime={post.createdAt.toISOString()}>{formatDate(post.createdAt)}</time>
              <div>
                <h2>
                  <Link href={`/posts/${post.id}`}>{post.title}</Link>
                </h2>
                <p>{excerpt(post.content)}</p>
                {owner && (
                  <div className="owner-tools">
                    <Link href={`/posts/${post.id}/edit`} aria-label={`Edit ${post.title}`}>
                      Edit
                    </Link>
                    <DeleteButton id={post.id} title={post.title} />
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {totalPages > 1 && (
        <nav className="pager" aria-label="Post pages">
          {page > 1 && <Link href={`/posts?page=${page - 1}`}>Newer posts</Link>}
          <span>
            Page {page} of {totalPages}
          </span>
          {page < totalPages && <Link href={`/posts?page=${page + 1}`}>Older posts</Link>}
        </nav>
      )}
    </div>
  );
}
