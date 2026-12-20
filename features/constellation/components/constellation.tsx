"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { useReducedMotion, useStageSize } from "@/features/afterglow/scene/use-stage";
import { Promenade } from "@/features/afterglow/components/promenade";
import { categories, profile } from "../content";
import { connections } from "../content/connections";
import type { Category, PortfolioItem } from "../content/types";
import { graphHeight, graphWidth, originId, type Positions } from "./graph";
import { placePreviews } from "./preview-labels";
import { useGraph } from "./use-graph";
import styles from "./constellation.module.css";

type Selection = { category: Category; item?: PortfolioItem };
type Panel = Selection | "index" | null;
const categoryById = new Map(categories.map((category) => [category.id, category]));
const coordinate = (value: number) => value.toFixed(3);
const allItems = new Map<string, { category: Category; item: PortfolioItem }>(
  categories.flatMap((category) => category.items.map((item) => [`${category.id}/${item.id}`, { category, item }])),
);

function getRelated(selection: Selection) {
  if (!selection.item) return [];
  const id = `${selection.category.id}/${selection.item.id}`;
  return connections.flatMap(({ from, to, label }) => {
    const other = from === id ? to : to === id ? from : null;
    const target = other ? allItems.get(other) : undefined;
    return target ? [{ ...target, label, other }] : [];
  });
}

export function Constellation({ desktop, mobile }: { desktop: Positions; mobile: Positions }) {
  const drawer = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const map = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const zoomFrom = useRef<DOMRect | null>(null);
  const lastTrigger = useRef<HTMLElement | null>(null);
  const drag = useRef<{
    id: string; pointer: number; x: number; y: number;
    offsetX: number; offsetY: number; moved: boolean;
  } | null>(null);
  const skipClick = useRef(false);
  const previewSuppressed = useRef(false);
  const releasePoint = useRef<{ x: number; y: number } | null>(null);
  const hoverExit = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [panel, setPanel] = useState<Panel>(null);
  const [expanded, setExpanded] = useState<Category | null>(null);
  const [reveal, setReveal] = useState(true);
  const [motionOverride, setMotionOverride] = useState<boolean | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const size = useStageSize(stage);
  const compact = size.width > 0 && (size.width <= 700 || size.height <= 470);
  const reduced = useReducedMotion();
  const paused = motionOverride ?? reduced;
  const dialogOpen = !!panel;
  const active = dragging ?? hovered ?? focused;
  const emphasis = active?.split("/")[0] as Category["id"] | undefined;
  const { graph, position, move, release, reset } = useGraph({
    map, positions: compact ? mobile : desktop,
    compact,
    narrow: size.width <= 520,
    expanded: expanded?.id ?? null,
    emphasis: emphasis ?? null,
    paused,
    suspended: dialogOpen,
  });
  const nodes = graph.byId;
  const activeNode = active ? nodes.get(active) : undefined;
  const neighbors = new Set<string>();

  if (dragging && !nodes.has(dragging)) setDragging(null);
  if (hovered && !nodes.has(hovered)) setHovered(null);

  useLayoutEffect(() => {
    const gesture = drag.current;
    if (!gesture || nodes.has(gesture.id)) return;
    drag.current = null;
    skipClick.current = gesture.moved;
    previewSuppressed.current = false;
    releasePoint.current = null;
  }, [nodes]);

  useLayoutEffect(() => {
    if (!focused || nodes.has(focused) || document.activeElement !== document.body) return;
    const categoryId = focused.split("/")[0];
    map.current?.querySelector<HTMLButtonElement>(`[data-node="${categoryId}"]`)?.focus({ preventScroll: true });
  }, [focused, nodes]);

  useLayoutEffect(() => {
    const start = zoomFrom.current;
    zoomFrom.current = null;
    const label = map.current?.querySelector<HTMLElement>('[aria-expanded="true"] span');
    if (!start || !label || paused || reduced) return;
    const end = label.getBoundingClientRect();
    const dx = start.x - end.x + (start.width - end.width) / 2;
    const dy = start.y - end.y + (start.height - end.height) / 2;
    const animation = label.animate([
      { transform: `translate(${dx}px, ${dy}px) scale(.65)` },
      { transform: "none" },
    ], { duration: 290, easing: "cubic-bezier(.2,.8,.24,1)" });
    return () => animation.cancel();
  }, [expanded, paused, reduced]);

  useLayoutEffect(() => {
    if (!stage.current || compact || expanded || !active || dragging) return;
    return placePreviews(stage.current);
  }, [active, compact, expanded, dragging, size]);

  useEffect(() => () => clearTimeout(hoverExit.current), []);

  useLayoutEffect(() => {
    if (panel) {
      if (!drawer.current?.open) drawer.current?.showModal();
      heading.current?.focus({ preventScroll: true });
      drawer.current?.scrollTo(0, 0);
    }
  }, [panel]);

  if (activeNode?.kind === "hub") {
    for (const node of graph.nodes) if (node.category === activeNode.category) neighbors.add(node.id);
  } else if (activeNode) {
    neighbors.add(activeNode.id);
    neighbors.add(activeNode.category!);
    for (const edge of graph.edges) {
      const other = edge.from === activeNode.id ? edge.to : edge.to === activeNode.id ? edge.from : null;
      if (!other) continue;
      neighbors.add(other);
    }
  }

  function preview(id: string | null) {
    clearTimeout(hoverExit.current);
    if (id) setHovered(id);
    else hoverExit.current = setTimeout(() => setHovered(null), 115);
  }

  function open(next: Panel, trigger?: HTMLElement) {
    if (trigger) lastTrigger.current = trigger;
    setHovered(null);
    setPanel(next);
  }

  function showCategory(category: Category | null) {
    clearTimeout(hoverExit.current);
    setHovered(null);
    setFocused(null);
    setReveal(!paused);
    setExpanded(category);
    reset();
    const hub = category ?? expanded;
    const trigger = map.current?.querySelector<HTMLButtonElement>(`[data-node="${hub?.id}"]`);
    if (category && trigger) zoomFrom.current = trigger.getBoundingClientRect();
    trigger?.focus({ preventScroll: true });
  }

  function beginDrag(event: PointerEvent<HTMLButtonElement>, id: string) {
    skipClick.current = false;
    if (event.button !== 0 || !event.isPrimary || !map.current) return;
    const node = position(id);
    if (!node) return;
    const { left, top, width, height } = map.current.getBoundingClientRect();
    drag.current = {
      id, pointer: event.pointerId, x: event.clientX, y: event.clientY,
      offsetX: event.clientX - (left + node.x * width / graphWidth),
      offsetY: event.clientY - (top + node.y * height / graphHeight),
      moved: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function dragNode(event: PointerEvent<HTMLButtonElement>) {
    const gesture = drag.current;
    if (!gesture || gesture.pointer !== event.pointerId || !map.current) return;
    if (!gesture.moved && Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) < 7) return;
    if (!gesture.moved) {
      gesture.moved = true;
      previewSuppressed.current = true;
      clearTimeout(hoverExit.current);
      setHovered(null);
      setFocused(null);
      setDragging(gesture.id);
    }
    const { left, top, width, height } = map.current.getBoundingClientRect();
    move(gesture.id, {
      x: (event.clientX - left - gesture.offsetX) * graphWidth / width,
      y: (event.clientY - top - gesture.offsetY) * graphHeight / height,
    });
  }

  function endDrag(event: PointerEvent<HTMLButtonElement>) {
    const gesture = drag.current;
    if (!gesture || gesture.pointer !== event.pointerId) return;
    drag.current = null;
    if (gesture.moved) {
      skipClick.current = true;
      releasePoint.current = { x: event.clientX, y: event.clientY };
      setDragging(null);
      release();
    }
  }

  return (
    <main className={styles.site}>
      <div ref={stage} className={styles.stage} data-motion={paused ? "paused" : "live"} data-expanded={!!expanded} onKeyDown={(event) => {
        if (event.key === "Escape" && expanded && !dialogOpen) showCategory(null);
      }}>
        <Promenade size={size} paused={paused || dialogOpen} />
        {expanded && (
          <button className={`${styles.indexButton} ${styles.reset}`} type="button" aria-label="Reset graph view"
            onClick={() => showCategory(null)}>
            <span aria-hidden="true">←</span> All categories
          </button>
        )}
        <header className={styles.header}>
          <Link className={styles.indexButton} href="/cv" prefetch={false}>CV</Link>
          <button className={styles.indexButton} type="button" aria-haspopup="dialog" onClick={(event) => open("index", event.currentTarget)}>
            Index <span aria-hidden="true">↗</span>
          </button>
        </header>
        <div ref={map} className={styles.graph} data-measured={size.width > 0} data-compact={compact} data-expanded={!!expanded}
          data-reveal={reveal} role="group" aria-label={expanded ? `${expanded.title} constellation` : "Portfolio constellation"}
          onPointerLeave={() => preview(null)}
          onPointerMove={(event) => {
            const last = releasePoint.current;
            if (!previewSuppressed.current || drag.current || !last || event.pointerType === "touch") return;
            if (Math.hypot(event.clientX - last.x, event.clientY - last.y) < 6) return;
            previewSuppressed.current = false;
            releasePoint.current = null;
            const node = (event.target as Element).closest<HTMLElement>("[data-node]");
            preview(node?.dataset.node ?? null);
          }}
          onClick={(event) => { if (event.target === event.currentTarget && expanded) showCategory(null); }}
        >
          {!expanded && <div className={styles.intro}>
            <h1 className="profile-title"><span className="sr-only">{profile.name}</span></h1>
            <p className="text-xl">{profile.role}</p>
          </div>}
          <svg className={styles.lines} viewBox={`0 0 ${graphWidth} ${graphHeight}`} preserveAspectRatio="none" aria-hidden="true">
            <g>
              {graph.edges.map(({ from, to, kind }) => {
                const a = nodes.get(from)!;
                const b = nodes.get(to)!;
                const hot = !!activeNode && (
                  (from === activeNode.id || to === activeNode.id) ||
                  (from === originId && to === activeNode.category)
                );
                return (
                  <line key={`${expanded ? "focus" : "map"}:${from}:${to}`} x1={coordinate(a.x)} y1={coordinate(a.y)} x2={coordinate(b.x)} y2={coordinate(b.y)}
                    style={{ transformOrigin: `${coordinate(a.x)}px ${coordinate(a.y)}px` }}
                    data-edge={kind} data-from={from} data-to={to} data-hot={hot} data-muted={!!activeNode && !hot} />
                );
              })}
            </g>
          </svg>
          {graph.nodes.map((node) => {
            const small = mobile[node.id];
            const parent = nodes.get(node.kind === "item" ? node.category! : originId);

            const position = {
              left: `${coordinate(node.x / graphWidth * 100)}%`, top: `${coordinate(node.y / graphHeight * 100)}%`,
              "--from-x": parent && `${coordinate((parent.x - node.x) / graphWidth * 100)}cqw`,
              "--from-y": parent && `${coordinate((parent.y - node.y) / graphHeight * 100)}cqh`,
              "--compact-x": small && `${coordinate(small[0] / graphWidth * 100)}cqw`,
              "--compact-y": small && `${coordinate(small[1] / graphHeight * 100)}cqh`,
            } as CSSProperties;
            if (node.kind === "origin") return <span key={node.id} className={styles.origin} style={position} aria-hidden="true" />;
            const category = categoryById.get(node.category!)!;
            const hub = node.kind === "hub";
            const item = allItems.get(node.id)?.item;
            const previewLabel = !expanded && !dragging && neighbors.has(node.id);
            const name = hub ? `${category.title}, ${category.items.length} items` : `${item?.title}, ${category.title}`;
            return (
              <button
                key={node.id} type="button" className={hub ? styles.hub : styles.satellite} style={position}
                data-node={node.id}
                data-emphasis={neighbors.has(node.id)} data-muted={!!activeNode && !neighbors.has(node.id)}
                data-dragging={dragging === node.id} data-preview={active === node.id} data-linked-label={!hub && previewLabel && active !== node.id}
                aria-label={name} aria-expanded={hub ? !!expanded : undefined} aria-haspopup={hub ? undefined : "dialog"}
                onPointerEnter={(event) => { if (event.pointerType !== "touch" && !previewSuppressed.current) preview(node.id); }}
                onPointerLeave={() => preview(null)}
                onFocus={(event) => {
                  if (event.currentTarget.matches(":focus-visible")) {
                    setHovered(null);
                    setFocused(node.id);
                  }
                }}
                onBlur={() => setFocused(null)}
                onPointerDown={(event) => beginDrag(event, node.id)}
                onPointerMove={dragNode}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onLostPointerCapture={endDrag}
                onClick={(event) => {
                  if (skipClick.current && event.detail > 0) {
                    skipClick.current = false;
                    return;
                  }
                  if (item) open({ category, item }, event.currentTarget);
                  else showCategory(expanded ? null : category);
                }}
              >
                {!hub && !expanded && <span className={styles.dot} data-dot="" aria-hidden="true" />}
                {hub
                  ? <span className={styles.nodeLabel}>{category.title}<sup>{category.items.length}</sup></span>
                  : <span className={styles.itemLabel} data-preview-label={previewLabel || undefined} aria-hidden="true">{item?.title}</span>}
              </button>
            );
          })}
        </div>
        <button className={styles.motion} type="button" aria-label={paused ? "Play animation" : "Pause animation"}
          onClick={() => {
            if (!paused) {
              reset();
              setReveal(false);
            }
            setMotionOverride(!paused);
          }}>
          <span aria-hidden="true">{paused ? "▶" : "Ⅱ"}</span>
        </button>
      </div>

      <dialog ref={drawer} className={styles.drawer} data-detail={!!panel && panel !== "index" && !!panel.item} aria-labelledby="panel-title" aria-describedby="panel-description"
        onClose={() => {
          setPanel(null);
          const trigger = lastTrigger.current;
          if (trigger?.isConnected) trigger.focus({ preventScroll: true });
          else if (trigger?.dataset.node) {
            const hub = trigger.dataset.node.split("/")[0];
            map.current?.querySelector<HTMLButtonElement>(`[data-node="${hub}"]`)?.focus({ preventScroll: true });
          }
        }}
        onClick={(event) => {
          if (event.target !== event.currentTarget) return;
          const bounds = event.currentTarget.getBoundingClientRect();
          if (event.clientX < bounds.left || event.clientX > bounds.right ||
              event.clientY < bounds.top || event.clientY > bounds.bottom) event.currentTarget.close();
        }}
      >
        <div className={styles.drawerTop}>
          {panel !== "index" && <button type="button" className={styles.back} onClick={() => open("index")}>← Index</button>}
          <button type="button" onClick={() => drawer.current?.close()} className={styles.close} aria-label="Close">×</button>
        </div>
        {panel === "index" && (
          <>
            <h2 id="panel-title" ref={heading} tabIndex={-1} className={styles.title}>Explore the index.</h2>
            <p id="panel-description" className={styles.description}>Browse every category in the constellation.</p>
            <nav className={styles.list} aria-label="Portfolio categories">
              {categories.map((category) => (
                <button key={category.id} type="button" onClick={() => open({ category })}>
                  {category.title} <small>{category.items.length}</small><b aria-hidden="true">↗</b>
                </button>
              ))}
            </nav>
          </>
        )}
        {panel && panel !== "index" && (
          <>
            <h2 id="panel-title" ref={heading} tabIndex={-1} className={styles.title}>{panel.item?.title ?? panel.category.title}</h2>
            <p id="panel-description" className={styles.description}>{panel.item?.description ?? panel.category.description}</p>
            {panel.item ? (
              <>
                <div className={styles.meta}>
                  {panel.item.date && <span>{panel.item.date}</span>}
                  {panel.item.url && <a href={panel.item.url}>Open link <span aria-hidden="true">↗</span></a>}
                </div>
                <Related selection={panel} open={open} />
                <button type="button" className={styles.back} onClick={() => open({ category: panel.category })}>← All {panel.category.title}</button>
              </>
            ) : panel.category.items.length ? (
              <ul className={styles.list}>
                {panel.category.items.map((item) => (
                  <li key={item.id}>
                    <button type="button" onClick={() => open({ category: panel.category, item })}>
                      {item.title}<b aria-hidden="true">↗</b>
                    </button>
                  </li>
                ))}
              </ul>
            ) : <p className={styles.empty}>There’s more to come here.</p>}
          </>
        )}
      </dialog>
    </main>
  );
}

function Related({ selection, open }: { selection: Selection; open: (next: Selection) => void }) {
  const related = getRelated(selection);
  if (!related.length) return null;
  return (
    <section className={styles.related}>
      <h2>Connections</h2>
      {related.map(({ other, label, category, item }) => (
        <button type="button" key={`${other}:${label}`} onClick={() => open({ category, item })}>
          <small>{label}</small>{item.title} <span aria-hidden="true">↗</span>
        </button>
      ))}
    </section>
  );
}
