import type { Note } from "@/content/types";

export function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="text-lg">{title}</h4>
      <div className="mt-3">{children}</div>
    </div>
  );
}

export function Bullets({ items, className = "" }: { items: string[]; className?: string }) {
  return (
    <ul className={`ticks space-y-2 text-muted ${className}`}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export function Notes({ items, className = "space-y-4" }: { items: Note[]; className?: string }) {
  return (
    <dl className={className}>
      {items.map((note) => (
        <div key={note.title}>
          <dt className="font-medium">{note.title}</dt>
          <dd className="mt-1 text-muted">{note.body}</dd>
        </div>
      ))}
    </dl>
  );
}
