import { Check } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Eyebrow, Screen, ScreenBody } from "../components/Screen";

export const AGE_STORAGE_KEY = "flickbean-age-18";
const HUB_URL = "https://jonbailey.xyz/";

function readConfirmed(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(AGE_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function writeConfirmed() {
  try {
    window.localStorage.setItem(AGE_STORAGE_KEY, "1");
  } catch {
    /* private mode */
  }
}

export function AgeGatedApp({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<"pending" | "blocked" | "ok">("pending");

  useEffect(() => {
    setStatus(readConfirmed() ? "ok" : "blocked");
  }, []);

  if (status === "pending") {
    return (
      <div className="relative h-dvh w-full overflow-hidden bg-bg" aria-busy="true">
        <Screen>
          <p className="sr-only" role="status">
            Loading
          </p>
          <noscript>
            <p className="max-w-xs text-center text-base leading-relaxed text-muted">
              Flickbean needs JavaScript to run. Turn it on, then reload.
            </p>
          </noscript>
        </Screen>
      </div>
    );
  }

  if (status === "blocked") {
    return (
      <div className="relative h-dvh w-full overflow-hidden bg-bg">
        <AgeGate
          onConfirm={() => {
            writeConfirmed();
            setStatus("ok");
          }}
        />
      </div>
    );
  }

  return (
    <>
      <HitsAfterConfirm />
      {children}
    </>
  );
}

function HitsAfterConfirm() {
  useEffect(() => {
    const src = "https://hits.jonbailey.xyz/c.js";
    if (document.querySelector(`script[src="${src}"][data-site="flickbean"]`)) {
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.defer = true;
    script.dataset.site = "flickbean";
    document.body.appendChild(script);
  }, []);
  return null;
}

function AgeGate({ onConfirm }: { onConfirm: () => void }) {
  const [checked, setChecked] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    dialogRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <Screen
      ref={dialogRef}
      tabIndex={-1}
      className="z-50 outline-none"
      role="dialog"
      aria-modal="true"
      aria-labelledby="age-gate-title"
      aria-describedby="age-gate-copy"
    >
      <ScreenBody>
        <Eyebrow />
        <h1
          id="age-gate-title"
          className="mt-3 font-display text-5xl font-semibold tracking-tight text-fg sm:text-6xl"
        >
          18+
        </h1>
        <p id="age-gate-copy" className="mt-4 max-w-xs text-base leading-relaxed text-muted">
          This game is for adults. Confirm you are 18 or older to enter.
        </p>

        <button
          type="button"
          role="checkbox"
          aria-checked={checked}
          onClick={() => setChecked((v) => !v)}
          className={`mt-8 flex min-h-12 w-full max-w-[280px] short:mt-5 items-center gap-3 rounded-xl border bg-elevated px-4 py-3 text-left transition-colors ${
            checked ? "border-accent/50" : "border-border hover:border-border-strong"
          }`}
        >
          <span
            className={`grid h-5 w-5 shrink-0 place-items-center rounded-[5px] border-[1.5px] transition-colors ${
              checked ? "border-accent bg-accent text-accent-fg" : "border-subtle bg-bg"
            }`}
            aria-hidden
          >
            {checked ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : null}
          </span>
          <span className="text-sm font-medium leading-snug text-fg">I am 18 or older</span>
        </button>

        <button
          type="button"
          disabled={!checked}
          onClick={onConfirm}
          className="mt-4 flex h-14 w-full max-w-[280px] items-center justify-center rounded-2xl bg-accent text-base font-semibold text-accent-fg transition-[transform,opacity] active:scale-[0.98] disabled:opacity-40 disabled:active:scale-100"
        >
          Enter
        </button>

        <a
          href={HUB_URL}
          className="mt-3 flex h-11 w-full max-w-[280px] items-center justify-center rounded-xl border border-border bg-elevated text-sm font-medium text-muted transition-colors hover:border-border-strong hover:text-fg"
        >
          Leave
        </a>
      </ScreenBody>
    </Screen>
  );
}
