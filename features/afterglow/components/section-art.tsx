import Image from "next/image";
import { art, sections, type SectionId } from "../content/portfolio";

export function SectionArt({ section, className }: { section: SectionId; className?: string }) {
  const [width, height] = sections[section].dimensions;
  return <Image src={art(section)} width={width} height={height} alt="" unoptimized draggable={false} className={className} />;
}
