/** Fallback de streaming pour les lectures dynamiques (session, stock, base). */
export function PageFallback({ label = "Chargement…" }: { label?: string }) {
  return (
    <p className="text-muted-foreground" role="status">
      {label}
    </p>
  );
}
