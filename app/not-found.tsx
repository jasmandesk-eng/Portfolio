import Link from "next/link";

export default function NotFound() {
  return (
    <main className="not-found">
      <p className="eyebrow">404</p>
      <h1>Page not found</h1>
      <p>The page you are looking for may have moved or does not exist.</p>
      <Link className="button button--dark" href="/">
        Return home
      </Link>
    </main>
  );
}
