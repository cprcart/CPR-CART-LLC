"use client";

export default function PostsError({ reset }: { reset: () => void }) {
  return (
    <div className="shell page">
      <h1 className="page-title">Posts didn&apos;t load</h1>
      <p>Something went wrong on our side. Try again in a moment.</p>
      <div className="actions">
        <button className="button" onClick={reset}>
          Try again
        </button>
      </div>
    </div>
  );
}
