import Link from "next/link";

interface UnavailableStateProps {
  title?: string;
  message: string;
  retryLabel?: string;
  onRetry?: () => void;
  homeLink?: boolean;
  compact?: boolean;
}

export default function UnavailableState({
  title = "Backend nicht erreichbar",
  message,
  retryLabel = "Erneut versuchen",
  onRetry,
  homeLink = false,
  compact = false,
}: UnavailableStateProps) {
  return (
    <div
      className={compact
        ? "rounded-2xl border border-border-warm bg-white/80 p-6 text-center"
        : "min-h-screen flex items-center justify-center bg-background px-6"}
    >
      <div className="max-w-md text-center">
        <h2 className="text-2xl font-light text-foreground">{title}</h2>
        <p className="mt-3 text-sm leading-6 text-muted">{message}</p>
        <div className="mt-6 flex items-center justify-center gap-3">
          {onRetry && (
            <button
              onClick={onRetry}
              className="rounded-full bg-accent-dark px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-85"
            >
              {retryLabel}
            </button>
          )}
          {homeLink && (
            <Link
              href="/"
              className="text-sm text-foreground opacity-60 transition-opacity hover:opacity-100"
            >
              ← Zur Startseite
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}