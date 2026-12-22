import Link from "next/link";

export default function NotFound() {
  return (
    <div className="shell page">
      <h1 className="page-title">Page not found</h1>
      <p>This page doesn&apos;t exist, or the post was removed.</p>
      <div className="actions">
        <Link className="button" href="/">
          Go to the homepage
        </Link>
      </div>
    </div>
  );
}
