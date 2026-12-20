import { useEffect, useRef } from "react";
import { Eyebrow, Screen, ScreenBody } from "../components/Screen";
import { playStart, unlockAudio } from "./audio";
import { CreditButton } from "./CreditButton";
import { useGame } from "./store";

export function StartScreen() {
  const started = useGame((s) => s.started);
  const start = useGame((s) => s.start);
  const totalRubs = useGame((s) => s.totalRubs);
  const screenRef = useRef<HTMLDivElement>(null);

  // Nothing holds focus once the age check closes, so park it here.
  useEffect(() => {
    if (!started) screenRef.current?.focus({ preventScroll: true });
  }, [started]);

  if (started) return null;

  const returning = totalRubs > 0;

  return (
    <Screen
      ref={screenRef}
      tabIndex={-1}
      className="z-40 outline-none"
      role="region"
      aria-labelledby="start-title"
    >
      <ScreenBody>
        <Eyebrow />
        <h1
          id="start-title"
          className="mt-3 font-display text-5xl font-semibold tracking-tight text-fg sm:text-6xl"
        >
          clit
        </h1>
        <p className="mt-4 max-w-xs text-base leading-relaxed text-muted">
          Like a screen-tap game - except you <span className="text-fg">rub</span>. Go fast for wet
          pops and uwus. Hold max speed for a prize.
        </p>

        <button
          type="button"
          onClick={() => {
            void unlockAudio().then(playStart);
            start();
          }}
          className="mt-10 flex h-14 w-full max-w-[280px] short:mt-6 items-center justify-center rounded-2xl bg-accent text-base font-semibold text-accent-fg transition-transform active:scale-[0.98]"
        >
          {returning ? "Continue rubbing" : "Start rubbing"}
        </button>

        <CreditButton className="mt-3" />

        <p className="mt-5 text-xs leading-relaxed text-subtle">
          Drag fast across the orb. Taps earn almost nothing.
          <span className="hidden [@media(hover:hover)_and_(pointer:fine)]:inline">
            {" "}
            On a keyboard, alternate the left and right arrow keys.
          </span>
        </p>
      </ScreenBody>
    </Screen>
  );
}
