"use client";

import { useEffect, useEffectEvent, useMemo, useRef, useState, type PointerEvent, type RefObject } from "react";
import type { Connection } from "../content/connections";
import { art, sectionIds, type SectionId } from "../content/portfolio";
import { clamp, loadImage, pixelRatio, resizeCanvas, type Point, type Size } from "../scene/canvas";
import { useFrame } from "../scene/use-frame";
import { bundleConnections, layoutGraph, nearestPoint, type Anchors, type GraphPoint, type Heat } from "./layout";
import { paintGraph } from "./paint";

type Options = {
  stage: RefObject<HTMLElement | null>;
  canvas: RefObject<HTMLCanvasElement | null>;
  size: Size;
  paused: boolean;
  drawerOpen: boolean;
  connections: readonly Connection[];
  openPoint: (point: GraphPoint) => void;
};

type Gesture = { section: SectionId; pointerId: number; start: Point; offset: Point; moved: boolean };
const zero = (): Point => ({ x: 0, y: 0 });

export function useNetwork({ stage, canvas, size, paused, drawerOpen, connections, openPoint }: Options) {
  const buttons = useRef<Partial<Record<SectionId, HTMLButtonElement>>>({});
  const points = useRef<GraphPoint[]>([]);
  const clock = useRef(0);
  const offsets = useRef<Anchors>({ work: zero(), research: zero(), friends: zero(), hobbies: zero() });
  const heat = useRef<Heat>({ work: 0, research: 0, friends: 0, hobbies: 0 });
  const pointer = useRef<Point | null>(null);
  const pinned = useRef<GraphPoint | null>(null);
  const gesture = useRef<Gesture | null>(null);
  const blockedClick = useRef<SectionId | null>(null);
  const [focused, setFocused] = useState<SectionId | null>(null);
  const [hovered, setHovered] = useState<GraphPoint | null>(null);
  const [dragging, setDragging] = useState<SectionId | null>(null);
  const [thumbnails, setThumbnails] = useState<readonly (HTMLImageElement | null)[]>([]);
  const bundles = useMemo(() => bundleConnections(connections), [connections]);

  useEffect(() => {
    let mounted = true;
    void Promise.all(Array.from({ length: 8 }, (_, index) => loadImage(art("topic-" + index)).catch(() => null)))
      .then((images) => { if (mounted) setThumbnails(images); });
    return () => { mounted = false; };
  }, []);

  function draw(delta: number) {
    if (!stage.current || !canvas.current || !size.width || !size.height) return;
    const { left, top } = stage.current.getBoundingClientRect();
    const anchors = {} as Anchors;
    const snap = paused || drawerOpen;

    for (const section of sectionIds) {
      const button = buttons.current[section];
      if (!button) return;
      const active = !drawerOpen && focused === section;
      const target = Number(active);
      heat.current[section] += (target - heat.current[section]) * (snap ? 1 : 1 - Math.exp(-10 * delta));

      const offset = offsets.current[section];
      if (gesture.current?.section !== section) {
        const attract = active && !snap ? pointer.current : null;
        const x = attract ? .045 * (attract.x - size.width / 2) : 0;
        const y = attract ? .045 * (attract.y - size.height * .4) : 0;
        const ease = snap ? 1 : 1 - Math.exp(-13 * delta);
        offset.x += (x - offset.x) * ease;
        offset.y += (y - offset.y) * ease;
      }
      button.style.setProperty("--drag-x", `${offset.x.toFixed(2)}px`);
      button.style.setProperty("--drag-y", `${offset.y.toFixed(2)}px`);
    }

    // Measure the illustration, so the lines track CSS hover scale and floating motion.
    for (const section of sectionIds) {
      const image = buttons.current[section]?.querySelector("img")?.getBoundingClientRect();
      if (!image) return;
      anchors[section] = { x: image.left + image.width / 2 - left, y: image.top + image.height / 2 - top };
    }

    const ctx = resizeCanvas(canvas.current, size, pixelRatio(size));
    if (!ctx) return;
    clock.current += delta;
    points.current = layoutGraph({
      ...size, anchors, bundles, heat: heat.current, elapsed: clock.current,
      pinned: drawerOpen ? null : pinned.current,
    });
    paintGraph(ctx, {
      ...size, points: points.current, thumbnails, elapsed: clock.current,
      hovered: drawerOpen ? null : hovered?.id ?? null, pointer: drawerOpen ? null : pointer.current,
    });
  }

  const redraw = useEffectEvent(() => draw(0));
  useEffect(() => { redraw(); }, [size, bundles, focused, hovered, thumbnails, paused, drawerOpen]);
  useFrame(!paused && !drawerOpen, draw);

  function focus(section: SectionId | null) {
    pinned.current = null;
    setHovered(null);
    setFocused(section);
  }

  function clearFocus() {
    pointer.current = null;
    focus(null);
  }

  function relativePosition(event: { clientX: number; clientY: number }) {
    const bounds = stage.current?.getBoundingClientRect();
    return { x: event.clientX - (bounds?.left ?? 0), y: event.clientY - (bounds?.top ?? 0) };
  }

  function hover(event: PointerEvent<HTMLElement>) {
    if (drawerOpen || gesture.current || event.pointerType === "touch") return;
    const position = relativePosition(event);
    pointer.current = position;
    const owner = (event.target as Element).closest<HTMLElement>("[data-section]");
    const section = sectionIds.find((id) => id === owner?.dataset.section);
    if (section) {
      if (section !== focused || hovered) focus(section);
      return;
    }

    const hit = nearestPoint(points.current, position, 13);
    if (hit && hit.id !== pinned.current?.id) {
      pinned.current = hit;
      setHovered(hit);
      setFocused(hit.section);
    } else if (!hit && focused) {
      focus(null);
    }
  }

  function beginDrag(event: PointerEvent<HTMLButtonElement>, section: SectionId) {
    if (event.button !== 0 || gesture.current) return;
    blockedClick.current = null;
    gesture.current = { section, start: relativePosition(event), pointerId: event.pointerId, offset: { ...offsets.current[section] }, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
    focus(section);
  }

  function moveDrag(event: PointerEvent<HTMLButtonElement>) {
    const drag = gesture.current;
    if (!drag || drag.pointerId !== event.pointerId || !stage.current) return;
    const p = relativePosition(event);
    const dx = p.x - drag.start.x;
    const dy = p.y - drag.start.y;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return;
    drag.moved = true;
    setDragging(drag.section);
    const button = event.currentTarget;
    const bounds = button.getBoundingClientRect();
    const area = stage.current.getBoundingClientRect();
    const x = Number.parseFloat(button.style.getPropertyValue("--drag-x")) || 0;
    const y = Number.parseFloat(button.style.getPropertyValue("--drag-y")) || 0;
    offsets.current[drag.section] = {
      x: clamp(drag.offset.x + dx, x + area.left - bounds.left, x + area.right - bounds.right),
      y: clamp(drag.offset.y + dy, y + area.top - bounds.top, y + area.top + size.height * .765 - bounds.bottom),
    };
    if (paused) draw(0);
  }

  function endDrag(event: PointerEvent<HTMLButtonElement>) {
    const drag = gesture.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    gesture.current = null;
    setDragging(null);
    if (drag.moved) {
      blockedClick.current = drag.section;
      clearFocus();
      if (paused) draw(0);
    }
  }

  function selectPoint(event: { clientX: number; clientY: number }) {
    const hit = nearestPoint(points.current, relativePosition(event), size.width < 700 ? 16 : 12);
    if (hit) {
      clearFocus();
      openPoint(hit);
    }
  }

  return {
    buttons, focused, hovered, dragging, hover, focus, clearFocus, beginDrag, moveDrag, endDrag, selectPoint,
    consumeDragClick(section: SectionId, detail: number) {
      const consumed = detail > 0 && blockedClick.current === section;
      blockedClick.current = null;
      return consumed;
    },
  };
}
