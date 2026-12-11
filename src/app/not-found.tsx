import { asset } from "@/lib/site";

export default function NotFound() {
  return (
    <main className="wrap py-24">
      <h1 className="text-4xl">Page not found</h1>
      <p className="mt-4 text-muted">This portfolio is a single page, and this address isn’t it.</p>
      <p className="mt-6">
        <a className="button button-solid" href={asset("/")}>
          Go to the portfolio
        </a>
      </p>
    </main>
  );
}
