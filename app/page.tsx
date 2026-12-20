import { Constellation } from "@/features/constellation/components/constellation";
import { buildGraph, type Positions } from "@/features/constellation/components/graph";

function positions(compact: boolean): Positions {
  const result: Positions = {};
  for (const { id, x, y } of buildGraph(compact, null).nodes) {
    result[id] = [+x.toFixed(4), +y.toFixed(4)];
  }
  return result;
}

export default function Home() {
  return (
    <>
      <link rel="preload" as="image" href="/afterglow/scene/dhaka.webp" fetchPriority="high" />
      <link rel="preload" as="image" href="/afterglow/art/saif-alvi-title.png" />
      <link rel="preload" as="font" type="font/woff2" crossOrigin="anonymous" href="/afterglow/fonts/ubuntu-mono.woff2" />
      <Constellation desktop={positions(false)} mobile={positions(true)} />
    </>
  );
}
