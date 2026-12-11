import { showPlaceholders } from "@/content/profile";

/** Clearly marks missing information. Hidden when `showPlaceholders` is false. */
export function Placeholder({ children }: { children: React.ReactNode }) {
  if (!showPlaceholders) return null;
  return (
    <span className="inline-block border border-dashed border-edge px-2 text-sm text-muted">
      {children}
    </span>
  );
}
