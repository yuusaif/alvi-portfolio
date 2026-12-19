import { Constellation } from "@/features/constellation/components/constellation";
import { buildGraph, type Positions } from "@/features/constellation/components/graph";

// Settle both overview layouts once during static generation.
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
      <link rel="preload" as="font" type="font/woff2" crossOrigin="anonymous" href="/afterglow/fonts/instrument.woff2" />
      <link rel="preload" as="font" type="font/woff2" crossOrigin="anonymous" href="/afterglow/fonts/instrument-italic.woff2" />
      <Constellation desktop={positions(false)} mobile={positions(true)} />
    </>
  );
}
