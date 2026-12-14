"use client";

import { useEffect, useRef } from "react";
import { Dialog } from "radix-ui";
import { Button } from "@/components/ui/button";
import type { Connection } from "../content/connections";
import { profile, sectionIds, sections, type SectionId } from "../content/portfolio";
import { ConnectionEditor } from "./connection-editor";
import { SectionArt } from "./section-art";
import styles from "./drawer.module.css";

export type Panel =
  | { kind: "index" }
  | { kind: "section"; section: SectionId; topic?: string }
  | { kind: "connections" }
  | { kind: "connection"; connection: Connection };

type Props = {
  panel: Panel;
  open: boolean;
  close: () => void;
  restoreFocus: (event: Event) => void;
  navigate: (panel: Panel) => void;
  connections: readonly Connection[];
  storageAvailable: boolean;
  update: (connections: Connection[]) => void;
};

function SectionList({ ids, open }: { ids: readonly SectionId[]; open: (id: SectionId) => void }) {
  return (
    <nav className={styles.sectionList} aria-label="Portfolio sections">
      {ids.map((id) => (
        <button key={id} type="button" onClick={() => open(id)}>
          <SectionArt section={id} presentation="panel" />
          {sections[id].title}
          <span aria-hidden="true">↗</span>
        </button>
      ))}
    </nav>
  );
}

export function Drawer({ panel: current, open, close, restoreFocus, navigate, connections, storageAvailable, update }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  const sectionId = current.kind === "section" ? current.section : null;
  const section = sectionId ? sections[sectionId] : null;
  const edge = current.kind === "connection" ? current.connection : null;
  const title = section?.title ?? edge?.label ?? (current.kind === "connections" ? "Connections" : "Index");
  const openSection = (id: SectionId) => navigate({ kind: "section", section: id });
  const nextId = sectionIds[(sectionIds.indexOf(sectionId ?? "work") + 1) % sectionIds.length];

  useEffect(() => {
    if (open) heading.current?.focus({ preventScroll: true });
  }, [current, open]);

  return (
    <Dialog.Root open={open} onOpenChange={(open) => { if (!open) close(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className={styles.overlay} />
        <Dialog.Content className={styles.drawer} aria-describedby={undefined} onCloseAutoFocus={restoreFocus}>
          <header className={styles.header}>
            <span aria-hidden="true" className={styles.brand}>sa<b>.</b></span>
            <div className={styles.headerActions}>
              {current.kind !== "index" && (
                <Button type="button" variant="ghost" onClick={() => navigate({ kind: "index" })}>
                  Index
                </Button>
              )}
              <Dialog.Close asChild>
                <Button type="button" variant="outline" className={styles.close}>Close <span aria-hidden="true">×</span></Button>
              </Dialog.Close>
            </div>
          </header>
          <div className={styles.body} key={sectionId ?? current.kind}>
            <Dialog.Title ref={heading} tabIndex={-1} className={styles.title}>{title}</Dialog.Title>
            {current.kind === "index" && (
              <>
                <SectionList ids={sectionIds} open={openSection} />
                <button type="button" className={styles.connectionLink} onClick={() => navigate({ kind: "connections" })}>
                  Connections <span>{connections.length}</span>
                </button>
                <nav className={styles.contact} aria-label="Contact">
                  <a href={profile.github}>GitHub</a>
                  <a href={`mailto:${profile.email}`}>Email</a>
                </nav>
              </>
            )}
            {current.kind === "section" && section && (
              <>
                {current.topic && <p className={styles.topic}>{current.topic}</p>}
                <SectionArt section={current.section} presentation="panel" className={styles.art} />
                <div className={styles.details}>
                  {section.details.map(({ heading, text }) => (
                    <section key={heading}>
                      <h3>{heading}</h3>
                      <p>{text}</p>
                    </section>
                  ))}
                </div>
                <details className={styles.topicMenu}>
                  <summary>Explore topics</summary>
                  <ul className={styles.topics} aria-label={`${section.title} topics`}>
                    {section.topics.map((topic) => (
                      <li key={topic}>
                        <button type="button" aria-pressed={current.topic === topic} onClick={() => navigate({ ...current, topic })}>{topic}</button>
                      </li>
                    ))}
                  </ul>
                </details>
              </>
            )}
            {edge && (
              <>
                {edge.example && <p className={styles.note}>Example connection</p>}
                <SectionList ids={[edge.from, edge.to]} open={openSection} />
                <button type="button" className={styles.textButton} onClick={() => navigate({ kind: "connections" })}>
                  View all connections
                </button>
              </>
            )}
            {current.kind === "connections" && (
              <ConnectionEditor {...{ connections, storageAvailable, update }} view={(connection) => navigate({ kind: "connection", connection })} />
            )}
          </div>
          {section && (
            <footer className={styles.footer}>
              <span>Next</span>
              <button type="button" onClick={() => openSection(nextId)}>{sections[nextId].title} <span aria-hidden="true">→</span></button>
            </footer>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
