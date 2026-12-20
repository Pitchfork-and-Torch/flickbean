import assert from "node:assert/strict";
import {
  KEY_IDLE_GAP_MS,
  KEY_MAX_SPEED,
  KEY_RUB_IDLE,
  KEY_STROKE_PX,
  keySide,
  keyStroke,
} from "../src/game/keyboardRub.ts";

// Left-hand and right-hand keys map to opposite sides. Everything else is ignored.
for (const key of ["ArrowLeft", "ArrowUp", "a", "A"]) assert.equal(keySide(key), -1, key);
for (const key of ["ArrowRight", "ArrowDown", "d", "D"]) assert.equal(keySide(key), 1, key);
for (const key of [" ", "Enter", "Tab", "Escape", "w", "ArrowLeftish"]) {
  assert.equal(keySide(key), 0, key);
}

// The first press is one slow stroke.
const first = keyStroke(KEY_RUB_IDLE, 1, 5000);
assert.ok(first.stroke);
assert.equal(first.stroke.side, 1);
assert.equal(first.stroke.distance, KEY_STROKE_PX);
assert.equal(first.stroke.dtSec, KEY_IDLE_GAP_MS / 1000);
assert.equal(first.stroke.speed, KEY_STROKE_PX / (KEY_IDLE_GAP_MS / 1000));
assert.deepEqual(first.state, { side: 1, at: 5000 });

// Pressing the same side again earns nothing and leaves the clock alone.
const same = keyStroke(first.state, 1, 5050);
assert.equal(same.stroke, null);
assert.equal(same.state, first.state);

// Switching sides is a stroke, timed from the previous one.
const second = keyStroke(same.state, -1, 5100);
assert.ok(second.stroke);
assert.equal(second.stroke.side, -1);
assert.equal(second.stroke.dtSec, 0.1);
assert.equal(second.stroke.speed, KEY_STROKE_PX / 0.1);
assert.deepEqual(second.state, { side: -1, at: 5100 });

// Quicker alternation is a faster stroke.
const quick = keyStroke(second.state, 1, 5180);
assert.ok(quick.stroke);
assert.ok(quick.stroke.speed > second.stroke.speed);

// Speed is capped, so a key-repeat trick cannot outrun a real rub.
const burst = keyStroke(quick.state, -1, 5181);
assert.ok(burst.stroke);
assert.equal(burst.stroke.speed, KEY_MAX_SPEED);
assert.ok(burst.stroke.dtSec > 0);

// A long pause counts as a slow stroke, never a negative or zero gap.
const late = keyStroke(burst.state, 1, 60_000);
assert.ok(late.stroke);
assert.equal(late.stroke.dtSec, KEY_IDLE_GAP_MS / 1000);
const skewed = keyStroke(late.state, -1, 59_000);
assert.ok(skewed.stroke);
assert.ok(skewed.stroke.dtSec > 0);
assert.equal(skewed.stroke.speed, KEY_MAX_SPEED);

console.log("keyboard rub checks passed");
