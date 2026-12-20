import { useEffect, useRef, useState, type ReactNode } from "react";

type Props = {
  onClose: () => void;
  labelledBy: string;
  /** Extra classes for the panel, e.g. its max width. */
  className?: string;
  children: ReactNode;
};

/**
 * Bottom sheet on phones, centered card from `sm` up. Takes focus when it
 * opens, closes on Escape or a backdrop press, and hands focus back after.
 */
export function Modal({ onClose, labelledBy, className = "", children }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  // Read on first render: the page behind goes inert as the dialog mounts,
  // which can drop focus before any effect has run.
  const [opener] = useState(() =>
    typeof document === "undefined" ? null : (document.activeElement as HTMLElement | null),
  );

  useEffect(() => {
    rootRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      const back = opener?.isConnected ? opener : document.getElementById("content");
      back?.focus({ preventScroll: true });
    };
  }, [onClose, opener]);

  return (
    <div
      ref={rootRef}
      tabIndex={-1}
      className="absolute inset-0 z-30 flex items-end justify-center outline-none sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
    >
      <div className="anim-fade absolute inset-0 bg-bg/70" aria-hidden onClick={onClose} />
      <div
        className={`anim-sheet relative z-10 flex max-h-[min(92dvh,780px)] w-full flex-col overflow-hidden rounded-t-2xl border border-border bg-surface shadow-soft sm:rounded-2xl ${className}`}
      >
        {children}
      </div>
    </div>
  );
}

export function ModalCloseButton({ onClose }: { onClose: () => void }) {
  return (
    <button
      type="button"
      onClick={onClose}
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-elevated text-muted transition-colors hover:border-border-strong hover:text-fg"
      aria-label="Close"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="M6 6l12 12M18 6L6 18"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
    </button>
  );
}
