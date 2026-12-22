"use client";

import Link from "next/link";
import { useActionState } from "react";
import { savePost, type PostFormState } from "./actions";

type Props = { post?: { id: number; title: string; content: string } };

export default function PostForm({ post }: Props) {
  const initial: PostFormState = {
    values: { title: post?.title ?? "", content: post?.content ?? "" },
  };
  const [state, action, pending] = useActionState(savePost, initial);

  return (
    <form action={action} className="form">
      {post && <input type="hidden" name="id" value={post.id} />}
      <label htmlFor="title">Title</label>
      <input id="title" name="title" type="text" required maxLength={160} defaultValue={state.values.title} />
      <label htmlFor="content">Post</label>
      <textarea
        id="content"
        name="content"
        required
        rows={post ? 16 : 7}
        defaultValue={state.values.content}
        aria-describedby="content-hint"
      />
      <p id="content-hint" className="hint">
        Leave a blank line between paragraphs.
      </p>
      <div aria-live="polite">
        {state.error && <p className="notice notice-error">{state.error}</p>}
        {state.publishedId && !pending && (
          <p className="notice">
            Published. <Link href={`/posts/${state.publishedId}`}>View the post</Link> or write another.
          </p>
        )}
      </div>
      <div className="actions">
        <button className="button" disabled={pending}>
          {pending ? "Saving…" : post ? "Save changes" : "Publish post"}
        </button>
        {post && (
          <Link className="button button-quiet" href={`/posts/${post.id}`}>
            Cancel
          </Link>
        )}
      </div>
    </form>
  );
}
