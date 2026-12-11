interface SectionProps {
  id: string;
  title: string;
  children: React.ReactNode;
  className?: string;
}

export function Section({ id, title, children, className = "py-16 sm:py-24" }: SectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-t border-line">
      <div className={`wrap ${className}`}>
        <h2 id={`${id}-title`} className="text-3xl sm:text-4xl">
          {title}
        </h2>
        {children}
      </div>
    </section>
  );
}
