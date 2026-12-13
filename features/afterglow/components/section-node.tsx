import type { ComponentPropsWithRef } from "react";
import { sections, type SectionId } from "../content/portfolio";
import { SectionArt } from "./section-art";
import styles from "./scene.module.css";

type Props = ComponentPropsWithRef<"button"> & {
  section: SectionId;
  count: number;
  focused: boolean;
  muted: boolean;
  dragging: boolean;
};

export function SectionNode({ section, count, focused, muted, dragging, ...button }: Props) {
  const title = sections[section].title;
  return (
    <button
      {...button}
      className={styles.node}
      type="button"
      data-section={section}
      data-focused={focused}
      data-muted={muted}
      data-dragging={dragging}
      aria-haspopup="dialog"
      aria-label={count ? `${title}, ${count} connections` : title}
    >
      <SectionArt section={section} />
      <span className={styles.label}>{title}{count > 0 && <sup aria-hidden="true">{count}</sup>}</span>
    </button>
  );
}
