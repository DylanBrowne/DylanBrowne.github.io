import { profile } from "@/content/profile";

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="wrap flex flex-wrap justify-between gap-4 py-8 text-sm text-muted">
        <p>© 2026 {profile.name}</p>
        <a className="link" href="#top">
          Back to top
        </a>
      </div>
    </footer>
  );
}
