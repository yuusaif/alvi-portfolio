"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { profile, sectionIds, type SectionId } from "../content/portfolio";
import { useConnections } from "../content/use-connections";
import type { GraphPoint } from "../network/layout";
import { useNetwork } from "../network/use-network";
import { useReducedMotion, useStageSize } from "../scene/use-stage";
import { Drawer, type Panel } from "./drawer";
import { Promenade } from "./promenade";
import { SectionNode } from "./section-node";
import styles from "./scene.module.css";

export function Afterglow() {
  const [panel, setPanel] = useState<Panel>({ kind: "index" });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [motionOverride, setMotionOverride] = useState<boolean | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const lastTrigger = useRef<HTMLElement | null>(null);
  const index = useRef<HTMLButtonElement>(null);
  const size = useStageSize(stage);
  const reduced = useReducedMotion();
  const paused = motionOverride ?? reduced;
  const { connections, update, storageAvailable } = useConnections();
  const network = useNetwork({
    stage, canvas, size, paused, drawerOpen, connections,
    openPoint(point: GraphPoint) {
      open(
        point.connection
          ? { kind: "connection", connection: point.connection }
          : { kind: "section", section: point.section, topic: point.label },
        network.buttons.current[point.section] ?? null,
      );
    },
  });

  function open(next: Panel, trigger: HTMLElement | null) {
    lastTrigger.current = trigger;
    network.clearFocus();
    setPanel(next);
    setDrawerOpen(true);
  }

  const counts: Record<SectionId, number> = { work: 0, research: 0, friends: 0, hobbies: 0 };
  for (const edge of connections) {
    counts[edge.from]++;
    counts[edge.to]++;
  }

  return (
    <main className={styles.site} data-open={drawerOpen}>
      <div
        ref={stage}
        className={styles.stage}
        inert={drawerOpen}
        data-paused={paused || drawerOpen}
        data-focused={network.focused !== null}
        data-point={network.hovered !== null}
        onPointerMove={network.hover}
        onPointerLeave={network.clearFocus}
        onClick={(event) => {
          if (!(event.target as Element).closest("button")) network.selectPoint(event);
        }}
      >
        <Promenade size={size} paused={paused || drawerOpen} />
        <canvas ref={canvas} className={styles.graph} aria-hidden="true" />
        <span className={styles.logo} aria-hidden="true">sa<b>.</b></span>
        <div className={styles.identity}>
          <h1>{profile.givenName} <em>{profile.familyName}</em></h1>
          <p>{profile.role}</p>
        </div>
        {sectionIds.map((section) => (
          <SectionNode
            key={section}
            section={section}
            count={counts[section]}
            focused={network.focused === section}
            muted={network.focused !== null && network.focused !== section}
            dragging={network.dragging === section}
            ref={(button) => {
              if (button) network.buttons.current[section] = button;
              else delete network.buttons.current[section];
            }}
            onFocus={() => network.focus(section)}
            onBlur={() => network.focus(null)}
            onPointerDown={(event) => network.beginDrag(event, section)}
            onPointerMove={network.moveDrag}
            onPointerUp={network.endDrag}
            onPointerCancel={network.endDrag}
            onLostPointerCapture={network.endDrag}
            onClick={(event) => {
              if (!network.consumeDragClick(section, event.detail)) open({ kind: "section", section }, event.currentTarget);
            }}
          />
        ))}
        <Button
          type="button" variant="ghost" className={styles.index} ref={index} aria-haspopup="dialog"
          onClick={(event) => open({ kind: "index" }, event.currentTarget)}
        >
          Index <span className={styles.indexIcon} aria-hidden="true" />
        </Button>
        <Button
          type="button" variant="ghost" size="icon" className={styles.motion}
          aria-label={paused ? "Play animation" : "Pause animation"}
          title={paused ? "Play animation" : "Pause animation"}
          onClick={() => setMotionOverride(!paused)}
        >
          <span className={styles.motionIcon} data-play={paused} aria-hidden="true" />
        </Button>
        {network.hovered && (
          <span
            className={styles.tooltip}
            style={{ left: Math.min(Math.max(network.hovered.x, 104), size.width - 104), top: network.hovered.y }}
            aria-hidden="true"
          >
            {network.hovered.label}
          </span>
        )}
      </div>
      <Drawer
        {...{ panel, connections, update, storageAvailable }}
        open={drawerOpen}
        close={() => setDrawerOpen(false)}
        navigate={setPanel}
        restoreFocus={(event) => {
          event.preventDefault();
          const button = lastTrigger.current ?? index.current;
          requestAnimationFrame(() => button?.focus({ preventScroll: true }));
        }}
      />
    </main>
  );
}
