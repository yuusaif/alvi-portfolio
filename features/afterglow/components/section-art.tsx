import Image from "next/image";
import { art, sections, type SectionId } from "../content/portfolio";

type Props = { section: SectionId; presentation?: "node" | "panel"; className?: string };

export function SectionArt({ section, presentation = "node", className }: Props) {
  const isPanel = presentation === "panel";
  const [width, height] = isPanel ? [512, 512] : sections[section].dimensions;
  const source = isPanel ? "panel-" + section : section;

  return (
    <Image
      src={art(source)}
      width={width}
      height={height}
      alt=""
      unoptimized
      draggable={false}
      className={className}
    />
  );
}
