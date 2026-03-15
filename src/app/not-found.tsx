import Link from "next/link";

export default function NotFoundPage() {
  return (
    <section className="panel" style={{ maxWidth: 600 }}>
      <h1>Page not found</h1>
      <p className="meta">The resource you requested does not exist or is no longer available.</p>
      <Link href="/" className="button button-primary">
        Go back home
      </Link>
    </section>
  );
}