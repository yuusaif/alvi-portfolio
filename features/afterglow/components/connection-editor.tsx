"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { isSectionId, type Connection } from "../content/connections";
import { sectionIds, sections } from "../content/portfolio";
import styles from "./drawer.module.css";

type Props = {
  connections: readonly Connection[];
  storageAvailable: boolean;
  update: (connections: Connection[]) => void;
  view: (connection: Connection) => void;
};

export function ConnectionEditor({ connections, storageAvailable, update, view }: Props) {
  const [notice, setNotice] = useState("");

  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const from = fields.get("from");
    const to = fields.get("to");
    if (!isSectionId(from) || !isSectionId(to) || from === to) {
      setNotice("Choose two different sections.");
      return;
    }
    const labels = String(fields.get("labels") ?? "").split(/\r?\n/).map((value) => value.trim()).filter(Boolean);
    if (!labels.length) {
      setNotice("Enter a connection name.");
      return;
    }
    const added = labels.map((label, index) => ({
      id: globalThis.crypto.randomUUID?.() ?? `edge-${Date.now()}-${index}-${Math.random().toString(36).slice(2)}`,
      from, to, label,
    }));
    update([...connections, ...added]);
    const input = form.elements.namedItem("labels");
    if (input instanceof HTMLTextAreaElement) input.value = "";
    setNotice(added.length === 1 ? "Connection added." : `${added.length} connections added.`);
  }

  const options = sectionIds.map((id) => <option key={id} value={id}>{sections[id].title}</option>);
  return (
    <>
      <form className={styles.editor} onSubmit={add}>
        <div className={styles.fields}>
          <label>From<select name="from" defaultValue="work">{options}</select></label>
          <label>To<select name="to" defaultValue="friends">{options}</select></label>
        </div>
        <label>People or projects<textarea name="labels" rows={3} placeholder="One per line" maxLength={4000} required /></label>
        <Button type="submit" className={styles.add}>Add connections</Button>
        <p className={styles.note}>{storageAvailable ? "Changes are saved in this browser." : "Changes last until you close this page."}</p>
        <p className={styles.notice} role="status">{notice}</p>
      </form>
      {connections.some((connection) => connection.example) && (
        <button
          type="button"
          className={styles.textButton}
          onClick={() => { update(connections.filter((connection) => !connection.example)); setNotice("Examples removed."); }}
        >
          Remove examples
        </button>
      )}
      <h3>{connections.length ? `${connections.length} ${connections.length === 1 ? "connection" : "connections"}` : "No connections yet"}</h3>
      <ul className={styles.edgeList}>
        {connections.map((connection) => (
          <li key={connection.id}>
            <button type="button" onClick={() => view(connection)} className={styles.edge}>
              {connection.label}
              <small>{connection.example ? "Example · " : ""}{sections[connection.from].title} ↔ {sections[connection.to].title}</small>
            </button>
            <Button
              type="button" variant="ghost" size="icon-lg" className={styles.remove}
              aria-label={`Remove ${connection.label}`}
              onClick={() => {
                update(connections.filter((item) => item.id !== connection.id));
                setNotice("Connection removed.");
              }}
            >
              ×
            </Button>
          </li>
        ))}
      </ul>
    </>
  );
}
