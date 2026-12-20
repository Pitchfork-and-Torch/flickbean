import { Link, type ErrorComponentProps } from "@tanstack/react-router";
import { Eyebrow, Screen, ScreenBody } from "./Screen";

const primaryAction =
  "mt-10 flex h-14 w-full max-w-[280px] items-center justify-center rounded-2xl bg-accent text-base font-semibold text-accent-fg transition-transform active:scale-[0.98]";

export function NotFoundScreen() {
  return (
    <div className="relative h-dvh w-full overflow-hidden">
      <Screen>
        <ScreenBody>
          <Eyebrow />
          <h1 className="mt-3 font-display text-5xl font-semibold tracking-tight text-fg sm:text-6xl">
            404
          </h1>
          <p className="mt-4 max-w-xs text-base leading-relaxed text-muted">
            Nothing to rub here. That page does not exist.
          </p>
          <Link to="/" className={primaryAction}>
            Back to the game
          </Link>
        </ScreenBody>
      </Screen>
    </div>
  );
}

export function ErrorScreen({ error }: ErrorComponentProps) {
  return (
    <div className="relative h-dvh w-full overflow-hidden" role="alert">
      <Screen>
        <ScreenBody>
          <Eyebrow />
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-fg sm:text-5xl">
            Something broke
          </h1>
          <p className="mt-4 max-w-xs text-base leading-relaxed text-muted">
            The game hit a snag. Progress saves on this device as you play, so a reload should pick
            up where you left off.
          </p>
          {import.meta.env.DEV && error instanceof Error ? (
            <pre className="mt-4 max-h-40 w-full select-text overflow-auto whitespace-pre-wrap rounded-xl border border-border bg-elevated p-3 text-left font-mono text-xs text-muted">
              {error.message}
            </pre>
          ) : null}
          <button type="button" onClick={() => window.location.reload()} className={primaryAction}>
            Reload
          </button>
        </ScreenBody>
      </Screen>
    </div>
  );
}
