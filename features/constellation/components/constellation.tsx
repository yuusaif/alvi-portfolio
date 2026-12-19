"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { useReducedMotion, useStageSize } from "@/features/afterglow/scene/use-stage";
import { Promenade } from "@/features/afterglow/components/promenade";
import { profile } from "@/features/afterglow/content/portfolio";
import { categories } from "../content";
import { connections } from "../content/connections";
import type { Category, PortfolioItem } from "../content/types";
import { graphHeight, graphWidth, originId, type Positions } from "./graph";
import { useGraph } from "./use-graph";
import styles from "./constellation.module.css";

type Selection = { category: Category; item?: PortfolioItem };
type Panel = Selection | "index" | null;
const categoryById = new Map(categories.map((category) => [category.id, category]));
// Keep server and browser attributes identical despite floating-point rounding differences.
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
  const inspectorHeading = useRef<HTMLHeadingElement>(null);
  const lastTrigger = useRef<HTMLElement | null>(null);
  const drag = useRef<{
    id: string; pointer: number; x: number; y: number;
    startX: number; startY: number; scaleX: number; scaleY: number; moved: boolean;
  } | null>(null);
  const skipClick = useRef(false);
  const hoverExit = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [panel, setPanel] = useState<Panel>(null);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [motionOverride, setMotionOverride] = useState<boolean | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const size = useStageSize(stage);
  const compact = size.width > 0 && (size.width <= 700 || size.height <= 470);
  const reduced = useReducedMotion();
  const paused = motionOverride ?? reduced;
  const dialogOpen = !!panel;
  const selectedId = selection?.item ? `${selection.category.id}/${selection.item.id}` : selection?.category.id;
  const active = dragging ?? hovered ?? focused ?? selectedId;
  const emphasis = active?.split("/")[0] as Category["id"] | undefined;
  const { graph, position, move, release, reset } = useGraph({
    map, positions: compact ? mobile : desktop,
    compact,
    expanded: compact ? selection?.category.id ?? null : null,
    emphasis: emphasis ?? null,
    paused,
    suspended: dialogOpen,
  });
  const nodes = graph.byId;
  const activeNode = active ? nodes.get(active) : undefined;
  const neighbors = new Set<string>();
  const linkedLabels = new Set<string>();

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
      if (edge.kind === "relationship" && linkedLabels.size < 2) linkedLabels.add(other);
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

  function clearSelection(restoreFocus: boolean) {
    const category = selection?.category.id;
    setSelection(null);
    setHovered(null);
    setFocused(null);
    reset();
    if (restoreFocus && category) {
      requestAnimationFrame(() => map.current?.querySelector<HTMLButtonElement>(`[data-node="${category}"]`)?.focus());
    }
  }

  function select(next: Selection, fromInspector = false) {
    setHovered(null);
    setFocused(null);
    setSelection(next);
    if (fromInspector) requestAnimationFrame(() => inspectorHeading.current?.focus());
  }

  function beginDrag(event: PointerEvent<HTMLButtonElement>, id: string) {
    skipClick.current = false;
    if (event.button !== 0 || !event.isPrimary || !map.current) return;
    const node = position(id);
    if (!node) return;
    const { width, height } = map.current.getBoundingClientRect();
    drag.current = {
      id, pointer: event.pointerId, x: event.clientX, y: event.clientY,
      startX: node.x, startY: node.y, scaleX: graphWidth / width, scaleY: graphHeight / height,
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
      setDragging(gesture.id);
    }
    move(gesture.id, {
      x: gesture.startX + (event.clientX - gesture.x) * gesture.scaleX,
      y: gesture.startY + (event.clientY - gesture.y) * gesture.scaleY,
    });
  }

  function endDrag(event: PointerEvent<HTMLButtonElement>) {
    const gesture = drag.current;
    if (!gesture || gesture.pointer !== event.pointerId) return;
    drag.current = null;
    if (gesture.moved) {
      skipClick.current = true;
      setDragging(null);
      release();
    }
  }

  return (
    <main className={styles.site}>
      <div ref={stage} className={styles.stage} data-motion={paused ? "paused" : "live"} onKeyDown={(event) => {
        if (event.key === "Escape" && selection && !dialogOpen) clearSelection(true);
      }}>
        <Promenade size={size} paused={paused || dialogOpen} />
        <header className={styles.header}>
          <Link className={styles.indexButton} href="/cv" prefetch={false}>CV</Link>
          <button className={styles.indexButton} type="button" aria-haspopup="dialog" onClick={(event) => open("index", event.currentTarget)}>
            Index <span aria-hidden="true">↗</span>
          </button>
        </header>
        <div ref={map} className={styles.graph} data-compact={compact} role="group" aria-label="Portfolio constellation"
          onPointerLeave={() => preview(null)}
          onClick={(event) => { if (event.target === event.currentTarget && selection) clearSelection(false); }}
        >
          <div className={styles.intro}>
            <h1>{profile.givenName} <em>{profile.familyName}</em></h1>
            <p>{profile.role}</p>
          </div>
          <svg className={styles.lines} viewBox={`0 0 ${graphWidth} ${graphHeight}`} preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <mask id="constellation-title-space" maskUnits="userSpaceOnUse" x="0" y="0" width={graphWidth} height={graphHeight}>
                <rect width={graphWidth} height={graphHeight} fill="white" />
                {!compact && <rect x="310" y="142" width="380" height="152" rx="14" fill="#999" />}
              </mask>
            </defs>
            <g mask={compact ? undefined : "url(#constellation-title-space)"}>
              {graph.edges.map(({ from, to, kind }) => {
                const a = nodes.get(from)!;
                const b = nodes.get(to)!;
                const hot = !!activeNode && (
                  (neighbors.has(from) && neighbors.has(to)) ||
                  (from === originId && to === activeNode.category) ||
                  (activeNode.kind === "hub" && kind === "relationship" && (neighbors.has(from) || neighbors.has(to)))
                );
                return (
                  <line key={`${from}:${to}`} x1={coordinate(a.x)} y1={coordinate(a.y)} x2={coordinate(b.x)} y2={coordinate(b.y)}
                    data-edge={kind} data-from={from} data-to={to} data-hot={hot} data-muted={!!activeNode && !hot} />
                );
              })}
            </g>
          </svg>
          {graph.nodes.map((node) => {
            const small = mobile[node.id];
            const position = {
              left: `${coordinate(node.x / graphWidth * 100)}%`, top: `${coordinate(node.y / graphHeight * 100)}%`,
              "--compact-x": small && `${coordinate(small[0] / graphWidth * 100)}%`,
              "--compact-y": small && `${coordinate(small[1] / graphHeight * 100)}%`,
            } as CSSProperties;
            if (node.kind === "origin") return <span key={node.id} className={styles.origin} style={position} aria-hidden="true" />;
            const category = categoryById.get(node.category!)!;
            const hub = node.kind === "hub";
            const item = allItems.get(node.id)?.item;
            const name = hub ? `${category.title}, ${category.items.length} items` : `${item?.title}, ${category.title}`;
            return (
              <button
                key={node.id} type="button" className={hub ? styles.hub : styles.satellite} style={position}
                data-node={node.id} data-side={node.x > 760 ? "left" : "right"}
                data-emphasis={neighbors.has(node.id)} data-muted={!!activeNode && !neighbors.has(node.id)}
                data-dragging={dragging === node.id} data-preview={active === node.id} data-linked-label={!compact && linkedLabels.has(node.id)}
                aria-label={name} aria-pressed={selectedId === node.id}
                onPointerEnter={(event) => { if (event.pointerType !== "touch") preview(node.id); }}
                onPointerLeave={() => preview(null)}
                onFocus={(event) => { if (event.currentTarget.matches(":focus-visible")) setFocused(node.id); }} onBlur={() => setFocused(null)}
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
                  if (selectedId === node.id) clearSelection(false);
                  else select({ category, item });
                }}
              >
                <span className={styles.dot} aria-hidden="true" />
                {hub
                  ? <span className={styles.nodeLabel}>{category.title}<sup>{category.items.length}</sup></span>
                  : <span className={styles.itemLabel} aria-hidden="true">{item?.title}</span>}
              </button>
            );
          })}
        </div>
        {selection && (
          <aside className={styles.inspector} aria-labelledby="constellation-selection">
            <div className={styles.inspectorHeader}>
              <h2 id="constellation-selection" tabIndex={-1} ref={inspectorHeading}>
                {selection.item?.title ?? selection.category.title}
              </h2>
              <button type="button" className={styles.reset} aria-label="Reset graph view" onClick={() => clearSelection(true)}>×</button>
            </div>
            <p>{selection.item?.description ?? selection.category.description}</p>
            <div className={styles.inspectorActions}>
              {selection.item && (
                <button type="button" onClick={() => select({ category: selection.category }, true)}>← {selection.category.title}</button>
              )}
              <button type="button" aria-haspopup="dialog" onClick={(event) => open(selection, event.currentTarget)}>
                {selection.item ? "View details" : `Browse ${selection.category.title}`} <span aria-hidden="true">↗</span>
              </button>
            </div>
            {selection.item && <Related selection={selection} open={(next) => select(next, true)} />}
          </aside>
        )}
        <button className={styles.motion} type="button" aria-label={paused ? "Play animation" : "Pause animation"}
          onClick={() => { if (!paused) reset(); setMotionOverride(!paused); }}>
          <span aria-hidden="true">{paused ? "▶" : "Ⅱ"}</span>
        </button>
      </div>

      <dialog ref={drawer} className={styles.drawer} aria-labelledby="panel-title" aria-describedby="panel-description"
        onClose={() => {
          setPanel(null);
          lastTrigger.current?.focus({ preventScroll: true });
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget && event.clientX < event.currentTarget.getBoundingClientRect().left) {
            event.currentTarget.close();
          }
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
