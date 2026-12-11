/** A numbered step heading, e.g. "1 · CHOOSE", used by the gift finder and the message writer. */
export function StepHeading({ id, n, children }: { id: string; n: number; children: React.ReactNode }) {
  return (
    <h2 id={id} className="font-mono text-small uppercase tracking-widest text-muted">
      <span className="text-accent">{n}</span> · {children}
    </h2>
  );
}
