"use client";

import { deletePost } from "./actions";

export default function DeleteButton({ id, title }: { id: number; title: string }) {
  return (
    <form
      action={deletePost}
      onSubmit={(event) => {
        if (!window.confirm(`Delete "${title}"? This can't be undone.`)) event.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button className="text-button" aria-label={`Delete ${title}`}>
        Delete
      </button>
    </form>
  );
}
