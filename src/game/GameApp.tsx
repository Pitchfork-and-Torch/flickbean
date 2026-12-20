import { useEffect } from "react";
import { AgeGatedApp } from "./AgeGate";
import { FACE_SRC } from "./face";
import { BadgeToast } from "./BadgeToast";
import { FacePile } from "./FacePile";
import { FrenzyFace } from "./FrenzyFace";
import { HUD } from "./HUD";
import { RubCanvas } from "./RubCanvas";
import { ShopPanel } from "./ShopPanel";
import { StartScreen } from "./StartScreen";
import { StatsPanel } from "./StatsPanel";
import { useGame } from "./store";

export function GameApp() {
  return (
    <AgeGatedApp>
      <GameShell />
    </AgeGatedApp>
  );
}

function GameShell() {
  const hydrate = useGame((s) => s.hydrate);
  const started = useGame((s) => s.started);
  const covered = useGame((s) => s.shopOpen || s.statsOpen);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  // Warm the prize face so its first flash is never blank.
  useEffect(() => {
    if (!started) return;
    const img = new Image();
    img.decoding = "async";
    img.src = FACE_SRC;
  }, [started]);

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-bg">
      {/* Off limits to focus and assistive tech while a screen or dialog sits on top. */}
      <div inert={!started || covered} className="absolute inset-0">
        <RubCanvas />
        <FacePile />
        <FrenzyFace />
        <HUD />
      </div>
      <ShopPanel />
      <StatsPanel />
      <BadgeToast />
      <StartScreen />
    </div>
  );
}
