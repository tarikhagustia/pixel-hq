// On-screen gamepad for phones/tablets: an analog stick (bottom-left) and an Ⓐ action button
// (bottom-right). The stick writes straight into game/touch.ts — no React state per move.
import { useRef } from 'react';
import { touch } from '../game/touch';
import { useStore } from '../state/store';

const RADIUS = 52; // px the knob can travel from the centre

export function TouchControls() {
  const baseRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const pointer = useRef<number | null>(null);
  const origin = useRef({ x: 0, y: 0 });
  const hint = useStore((s) => s.hint);

  const moveKnob = (dx: number, dy: number) => {
    if (knobRef.current) knobRef.current.style.transform = `translate(${dx}px, ${dy}px)`;
  };

  const update = (cx: number, cy: number) => {
    let dx = cx - origin.current.x, dy = cy - origin.current.y;
    const d = Math.hypot(dx, dy);
    if (d > RADIUS) { dx = (dx / d) * RADIUS; dy = (dy / d) * RADIUS; }
    moveKnob(dx, dy);
    touch.x = dx / RADIUS;
    touch.y = dy / RADIUS;
  };

  const onDown = (e: React.PointerEvent) => {
    if (pointer.current !== null) return;
    pointer.current = e.pointerId;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const r = baseRef.current!.getBoundingClientRect();
    origin.current = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    baseRef.current!.classList.add('active');
    update(e.clientX, e.clientY);
  };
  const onMove = (e: React.PointerEvent) => { if (e.pointerId === pointer.current) update(e.clientX, e.clientY); };
  const onUp = (e: React.PointerEvent) => {
    if (e.pointerId !== pointer.current) return;
    pointer.current = null;
    touch.x = 0; touch.y = 0;
    moveKnob(0, 0);
    baseRef.current?.classList.remove('active');
  };

  return (
    <>
      <div className="stick-zone" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        <div className="stick-base" ref={baseRef}>
          <div className="stick-knob" ref={knobRef} />
        </div>
      </div>
      <button
        className={`action-btn ${hint ? 'ready' : ''}`}
        onPointerDown={(e) => { e.preventDefault(); touch.action = true; navigator.vibrate?.(12); }}
        aria-label="Action (sit, stand, ride, talk)"
      >A</button>
    </>
  );
}
