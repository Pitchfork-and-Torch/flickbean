import { useEffect, useRef, useState, type ReactNode } from "react";
import { CreditButton } from "./CreditButton";
import { rankDisplayName } from "./progression";
import { dailyChip, type DailyFlick } from "./daily";
import { formatRubs, useGame } from "./store";
import { FRENZY_SPEED } from "./types";

export function HUD() {
  const rubs = useGame((s) => s.rubs);
  const heat = useGame((s) => s.heat);
  const combo = useGame((s) => s.combo);
  const frenzy = useGame((s) => s.frenzy);
  const lastSpeed = useGame((s) => s.lastSpeed);
  const beanMaster = useGame((s) => s.beanMaster);
  const orbital = useGame((s) => s.orbital);
  const voidbean = useGame((s) => s.voidbean);
  const titleAsO = useGame((s) => s.titleAsO);
  const setShopOpen = useGame((s) => s.setShopOpen);
  const setShopTab = useGame((s) => s.setShopTab);
  const setStatsOpen = useGame((s) => s.setStatsOpen);
  const resetProgress = useGame((s) => s.resetProgress);
  const toggleTitleAsO = useGame((s) => s.toggleTitleAsO);
  const rubbing = useGame((s) => s.rubbing);
  const muted = useGame((s) => s.muted);
  const setMutedPref = useGame((s) => s.setMutedPref);
  const daily = useGame((s) => s.daily);
  const claimDaily = useGame((s) => s.claimDaily);
  const started = useGame((s) => s.started);

  const fast = rubbing && lastSpeed >= FRENZY_SPEED;
  const nearPrize = frenzy >= 0.72;

  const rank = rankDisplayName(voidbean, orbital, beanMaster, titleAsO);

  const status =
    nearPrize && rubbing
      ? "Almost there - keep the speed"
      : fast
        ? "Keep the speed - prize charging"
        : heat > 0.85
          ? "Keep rubbing - climax building"
          : null;

  const onRankClick = () => {
    if (voidbean) {
      // One click → O (toggle)
      toggleTitleAsO();
      return;
    }
    if (orbital) setShopTab("path");
    else if (beanMaster) setShopTab("ascend");
    setShopOpen(true);
  };

  const onReset = () => {
    if (
      typeof window !== "undefined" &&
      window.confirm("Reset all progress? This cannot be undone.")
    ) {
      resetProgress();
    }
  };

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col">
      <div className="pointer-events-auto flex items-start justify-between gap-3 p-4 pt-[max(1rem,env(safe-area-inset-top))]">
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-subtle">rubs</p>
          <p className="mt-0.5 truncate font-display text-3xl font-semibold tracking-tight text-fg tabular sm:text-4xl">
            {formatRubs(rubs)}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            {combo > 1 && <p className="text-sm font-medium text-accent tabular">{combo} combo</p>}
            {started && <DailyChip daily={daily} onClaim={claimDaily} />}
            {rank && (
              <button
                type="button"
                onClick={onRankClick}
                className={`inline-flex items-center gap-1 rounded-full border border-accent/40 bg-elevated px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-accent transition-transform active:scale-[0.97] ${
                  voidbean && titleAsO ? "min-w-8 justify-center text-sm" : ""
                }`}
                aria-label={
                  voidbean
                    ? titleAsO
                      ? "Title O  -  tap for BEAN GOD"
                      : "BEAN GOD  -  tap to become O"
                    : `${rank} rank  -  open progression`
                }
              >
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent" />
                {rank}
              </button>
            )}
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          <IconButton label={muted ? "Unmute" : "Mute"} onClick={() => setMutedPref(!muted)}>
            {muted ? <MuteIcon /> : <SoundIcon />}
          </IconButton>
          <IconButton label="Stats" onClick={() => setStatsOpen(true)}>
            <ChartIcon />
          </IconButton>
          <IconButton
            label="Path"
            onClick={() => {
              setShopTab(beanMaster ? "path" : "core");
              setShopOpen(true);
            }}
            primary
          >
            <ShopIcon />
          </IconButton>
        </div>
      </div>

      <div className="pointer-events-none mx-auto mt-1 w-full max-w-xs px-5">
        <div className="rounded-2xl border border-border/60 bg-bg/65 px-3.5 pb-3 pt-2.5">
          <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.12em] text-muted">
            <span>Heat</span>
            <span className="tabular text-fg/85">{Math.round(heat * 100)}%</span>
          </div>
          <div
            className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-border-strong"
            role="progressbar"
            aria-label="Heat"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(heat * 100)}
          >
            <div
              className="h-full rounded-full bg-heat transition-[width] duration-100 ease-out"
              style={{ width: `${Math.max(2, heat * 100)}%` }}
            />
          </div>

          <div className="mt-2.5 flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.12em] text-muted">
            <span>Frenzy</span>
            <span className={`tabular ${fast ? "text-accent" : "text-fg/85"}`}>
              {fast ? "MAX SPEED" : `${Math.round(frenzy * 100)}%`}
            </span>
          </div>
          <div
            className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-border-strong"
            role="progressbar"
            aria-label="Frenzy"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(frenzy * 100)}
          >
            <div
              className="h-full rounded-full bg-fg/80 transition-[width] duration-75 ease-out"
              style={{ width: `${Math.max(frenzy > 0 ? 2 : 0, frenzy * 100)}%` }}
            />
          </div>
        </div>
        {status && (
          <p className="anim-fade mx-auto mt-2 w-fit rounded-full border border-accent/30 bg-bg/80 px-3 py-1 text-center text-xs font-medium text-accent">
            {status}
          </p>
        )}
      </div>

      <div className="flex-1" />

      <div className="pointer-events-none relative flex items-end justify-center px-3 pb-[max(4.5rem,calc(env(safe-area-inset-bottom)+3.75rem))]">
        <button
          type="button"
          onClick={onReset}
          className="pointer-events-auto absolute bottom-0 left-3 z-10 min-h-11 rounded-lg px-2 py-2 text-[11px] font-medium tracking-wide text-muted transition-colors hover:text-fg"
          aria-label="Reset stats"
        >
          Reset
        </button>

        <div className="flex flex-col items-center gap-2">
          <p
            className={`max-w-[19rem] rounded-2xl bg-bg/65 px-3.5 py-1.5 text-center text-sm text-balance text-muted transition-opacity duration-300 sm:max-w-none ${
              rubbing ? "opacity-0" : "opacity-100"
            }`}
          >
            <span className="block sm:inline">Rub fast for wet pops</span>
            <span className="hidden sm:inline"> · </span>
            <span className="block sm:inline">hold max speed for a prize</span>
          </p>
          <CreditButton compact />
        </div>
      </div>

      {started && <Announcer />}
    </div>
  );
}

/** Speaks the big moments for screen readers. The meters alone are silent. */
function Announcer() {
  const prizes = useGame((s) => s.prizes);
  const climaxes = useGame((s) => s.climaxes);
  const seen = useRef({ prizes, climaxes });
  const [message, setMessage] = useState("");

  useEffect(() => {
    const was = seen.current;
    seen.current = { prizes, climaxes };
    if (prizes > was.prizes) setMessage(`Frenzy prize. ${prizes} so far.`);
    else if (climaxes > was.climaxes) setMessage(`Climax. ${climaxes} so far.`);
  }, [prizes, climaxes]);

  return (
    <p className="sr-only" role="status">
      {message}
    </p>
  );
}

function DailyChip({ daily, onClaim }: { daily: DailyFlick; onClaim: () => boolean }) {
  const ready = !daily.claimed && daily.progressPx >= daily.goalPx;
  const chip = dailyChip(daily);
  return (
    <button
      type="button"
      disabled={!ready}
      aria-label={chip.label}
      title={chip.title}
      onClick={() => {
        if (ready) onClaim();
      }}
      className={`inline-flex min-h-6 items-center gap-1 rounded-full border bg-elevated px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] disabled:opacity-100 ${
        ready ? "border-accent/40 text-accent" : "border-border text-muted"
      }`}
    >
      {chip.text}
    </button>
  );
}

function IconButton({
  children,
  label,
  onClick,
  primary,
}: {
  children: ReactNode;
  label: string;
  onClick: () => void;
  primary?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`pointer-events-auto flex h-11 min-w-11 items-center justify-center gap-2 rounded-xl border px-3 text-sm font-medium transition-colors active:scale-[0.98] ${
        primary
          ? "border-accent/30 bg-accent text-accent-fg hover:bg-accent/90"
          : "border-border bg-elevated/90 text-fg hover:border-border-strong"
      }`}
    >
      {children}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

function ShopIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4 8h16l-1.2 11.2A2 2 0 0 1 16.81 21H7.19a2 2 0 0 1-1.99-1.8L4 8Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M8 8V6a4 4 0 1 1 8 0v2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SoundIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4 10v4h3.2L12 18V6L7.2 10H4Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M16 9.5c1.2 1 1.8 2.2 1.8 2.5s-.6 1.5-1.8 2.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MuteIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4 10v4h3.2L12 18V6L7.2 10H4Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M16 10l5 5M21 10l-5 5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ChartIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M4 19V5M4 19h16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path
        d="M8 15v-4M12 15V8M16 15v-6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
