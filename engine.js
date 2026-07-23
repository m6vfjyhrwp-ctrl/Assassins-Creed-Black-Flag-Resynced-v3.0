"use strict";
/** Animus Map Engine 3.0 — dependency-free pan/zoom focused on iPhone Safari. */
(() => {
  const viewport = document.getElementById("viewport");
  const stage = document.getElementById("stage");
  if (!viewport || !stage) return;
  const state = { x: 0, y: 0, scale: 1, min: 1, max: 6, pointers: new Map(), velocityX: 0, velocityY: 0, raf: 0, pinchDistance: 0, pinchScale: 1, changedTimer: 0 };
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  function bounds() {
    const vw = viewport.clientWidth, vh = viewport.clientHeight;
    return { minX: Math.min(0, vw - vw * state.scale), maxX: 0, minY: Math.min(0, vh - vh * state.scale), maxY: 0 };
  }
  function constrain() { const b = bounds(); state.x = clamp(state.x, b.minX, b.maxX); state.y = clamp(state.y, b.minY, b.maxY); }
  function notifyChange() { clearTimeout(state.changedTimer); state.changedTimer = setTimeout(() => window.dispatchEvent(new CustomEvent("acbf:map-change")), 80); }
  function render(notify = true) {
    constrain(); stage.style.transform = `translate3d(${state.x}px,${state.y}px,0) scale(${state.scale})`;
    document.documentElement.style.setProperty("--marker-scale", String(1 / Math.sqrt(state.scale)));
    if (notify) notifyChange();
  }
  function zoomAt(nextScale, clientX, clientY) {
    const rect = viewport.getBoundingClientRect(); const px = clientX - rect.left, py = clientY - rect.top; const old = state.scale;
    nextScale = clamp(nextScale, state.min, state.max); if (Math.abs(nextScale - old) < .001) return;
    const worldX = (px - state.x) / old, worldY = (py - state.y) / old;
    state.scale = nextScale; state.x = px - worldX * nextScale; state.y = py - worldY * nextScale; render();
  }
  function focusPercent(xPercent, yPercent, nextScale = 2.5, targetX = viewport.clientWidth / 2, targetY = viewport.clientHeight / 2) {
    stopInertia(); state.scale = clamp(nextScale, state.min, state.max);
    const worldX = viewport.clientWidth * xPercent / 100, worldY = viewport.clientHeight * yPercent / 100;
    state.x = targetX - worldX * state.scale; state.y = targetY - worldY * state.scale; render();
  }
  function stopInertia() { if (state.raf) cancelAnimationFrame(state.raf); state.raf = 0; }
  function inertia() {
    stopInertia(); let last = performance.now();
    const tick = now => { const dt = Math.min(32, now - last) / 16.67; last = now; state.x += state.velocityX * dt; state.y += state.velocityY * dt; state.velocityX *= Math.pow(.91, dt); state.velocityY *= Math.pow(.91, dt); render(false); if (Math.hypot(state.velocityX, state.velocityY) > .18) state.raf = requestAnimationFrame(tick); else { state.raf = 0; notifyChange(); } };
    state.raf = requestAnimationFrame(tick);
  }
  const points = () => [...state.pointers.values()];
  const pointerDistance = () => { const p = points(); return p.length < 2 ? 0 : Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y); };
  const pointerMidpoint = () => { const p = points(); return { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 }; };
  viewport.addEventListener("pointerdown", event => {
    if (event.target.closest("button")) return; stopInertia(); viewport.setPointerCapture?.(event.pointerId);
    state.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY, t: performance.now() });
    if (state.pointers.size === 2) { state.pinchDistance = pointerDistance(); state.pinchScale = state.scale; }
  });
  viewport.addEventListener("pointermove", event => {
    const previous = state.pointers.get(event.pointerId); if (!previous) return;
    const now = performance.now(), dx = event.clientX - previous.x, dy = event.clientY - previous.y, dt = Math.max(8, now - previous.t);
    state.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY, t: now });
    if (state.pointers.size === 1) { state.x += dx; state.y += dy; state.velocityX = dx * 16.67 / dt; state.velocityY = dy * 16.67 / dt; render(false); }
    else if (state.pointers.size === 2) { const d = pointerDistance(), midpoint = pointerMidpoint(); if (state.pinchDistance) zoomAt(state.pinchScale * d / state.pinchDistance, midpoint.x, midpoint.y); }
  });
  const endPointer = event => { if (!state.pointers.has(event.pointerId)) return; state.pointers.delete(event.pointerId); if (!state.pointers.size) inertia(); else if (state.pointers.size === 1) points()[0].t = performance.now(); };
  viewport.addEventListener("pointerup", endPointer); viewport.addEventListener("pointercancel", endPointer);
  viewport.addEventListener("dblclick", event => { event.preventDefault(); zoomAt(state.scale < 2.5 ? state.scale * 1.75 : 1, event.clientX, event.clientY); });
  viewport.addEventListener("wheel", event => { event.preventDefault(); zoomAt(state.scale * Math.exp(-event.deltaY * .0015), event.clientX, event.clientY); }, { passive: false });
  document.getElementById("zoomIn")?.addEventListener("click", () => { const r = viewport.getBoundingClientRect(); zoomAt(state.scale * 1.35, r.left + r.width / 2, r.top + r.height / 2); });
  document.getElementById("zoomOut")?.addEventListener("click", () => { const r = viewport.getBoundingClientRect(); zoomAt(state.scale / 1.35, r.left + r.width / 2, r.top + r.height / 2); });
  document.getElementById("reset")?.addEventListener("click", () => { stopInertia(); Object.assign(state, { x: 0, y: 0, scale: 1, velocityX: 0, velocityY: 0 }); render(); window.dispatchEvent(new CustomEvent("acbf:map-reset")); });
  window.addEventListener("resize", () => render(false), { passive: true });
  window.ACBF_MAP = { reset: () => document.getElementById("reset")?.click(), getState: () => ({ x: state.x, y: state.y, scale: state.scale }), zoomTo: zoomAt, focusPercent };
  render(false);
})();
