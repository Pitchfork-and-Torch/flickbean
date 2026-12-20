import type { ComponentProps, ReactNode } from "react";
import { SITE_HOST } from "../site";

/**
 * Full-bleed centered layout shared by the age check, the start screen and the
 * status pages. The content scrolls when the window is shorter than it is, so
 * nothing gets clipped on a phone held sideways or at high zoom.
 */
export function Screen({ children, className = "", ...rest }: ComponentProps<"div">) {
  return (
    <div className={`absolute inset-0 bg-bg ${className}`} {...rest}>
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <div
          className="absolute left-1/2 top-[38%] h-[min(70vw,420px)] w-[min(70vw,420px)] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-40"
          style={{
            background:
              "radial-gradient(circle, color-mix(in oklab, var(--color-accent) 35%, transparent) 0%, transparent 70%)",
          }}
        />
      </div>
      <div className="scroll-thin absolute inset-0 overflow-y-auto overscroll-contain">
        <div className="flex min-h-full flex-col items-center justify-center px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))]">
          {children}
        </div>
      </div>
    </div>
  );
}

export function ScreenBody({ children }: { children: ReactNode }) {
  return (
    <div className="anim-rise relative flex w-full max-w-sm flex-col items-center text-center">
      {children}
    </div>
  );
}

export function Eyebrow({ children = SITE_HOST }: { children?: ReactNode }) {
  return (
    <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-subtle">{children}</p>
  );
}
