import { useEffect, useRef } from 'react';

const SIZE = 120; // display size of Tentomon in px
const PAD = 16; // margin to keep him away from the viewport edges
const DRIFT_SPEED = 40; // slow drift speed, in px per second
const TELEPORT_PER_SEC = 0.15; // average number of random teleports per second

// Moves the element around the viewport and returns a function that stops it.
// This updates the DOM directly to avoid a React render on every frame.
function roam(element) {
  let x = 0;
  let y = 0; // current position of the top-left corner
  let vx = 0;
  let vy = 0; // drift velocity in px per second
  let lastTime = null;
  let frame = null;

  const maxSpot = () => ({
    maxX: Math.max(PAD, window.innerWidth - SIZE - PAD),
    maxY: Math.max(PAD, window.innerHeight - SIZE - PAD),
  });

  // Pick a new random drift direction.
  function newDrift() {
    const angle = Math.random() * Math.PI * 2;
    vx = Math.cos(angle) * DRIFT_SPEED;
    vy = Math.sin(angle) * DRIFT_SPEED;
  }

  // Jump to a random spot, kept PAD px away from the viewport edges.
  function randomSpot() {
    const { maxX, maxY } = maxSpot();
    x = PAD + Math.random() * (maxX - PAD);
    y = PAD + Math.random() * (maxY - PAD);
  }

  function applyPosition() {
    element.style.left = `${Math.floor(x)}px`;
    element.style.top = `${Math.floor(y)}px`;
  }

  function tick(now) {
    if (lastTime === null) {
      lastTime = now;
    }
    // Clamp dt so a backgrounded tab doesn't cause a huge jump.
    const dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;

    if (Math.random() < TELEPORT_PER_SEC * dt) {
      // Occasionally teleport to a random spot instead of drifting.
      randomSpot();
      newDrift();
    } else {
      // Drift slowly across the screen.
      x += vx * dt;
      y += vy * dt;

      // Wrap around the edges so he keeps moving across the screen.
      const maxX = window.innerWidth - SIZE;
      const maxY = window.innerHeight - SIZE;
      if (x < -SIZE) {
        x = maxX;
      } else if (x > maxX) {
        x = -SIZE;
      }
      if (y < -SIZE) {
        y = maxY;
      } else if (y > maxY) {
        y = -SIZE;
      }
    }

    applyPosition();
    frame = requestAnimationFrame(tick);
  }

  // Keep him inside the viewport when the window is resized.
  function onResize() {
    const { maxX, maxY } = maxSpot();
    x = Math.min(Math.max(PAD, x), maxX);
    y = Math.min(Math.max(PAD, y), maxY);
    applyPosition();
  }

  window.addEventListener('resize', onResize);
  randomSpot();
  newDrift();
  applyPosition();
  frame = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('resize', onResize);
  };
}

export default function Tentomon() {
  const ref = useRef(null);

  useEffect(() => roam(ref.current), []);

  return (
    <div id="tentomon" ref={ref} style={{ width: SIZE, height: SIZE }}>
      <img src="img/Tentomon.gif" alt="Tentomon!" />
    </div>
  );
}
