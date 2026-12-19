import type { PortfolioItem } from "../types";

export const items: PortfolioItem[] = [
  {
    id: "wsn-thesis",
    title: "Wireless sensor networks thesis",
    description: "Evaluated a sleep scheduling approach that combined DBSCAN clustering with GRU prediction to reduce transmissions in simulated wireless sensor networks.",
    date: "2025"
  },
  {
    id: "dgs-wsn",
    title: "DGS-WSN",
    description: "IEEE IC3SIS conference paper on energy-efficient data transmission using DBSCAN and GRU-based sleep scheduling.",
    date: "2026",
    url: "https://doi.org/10.1109/IC3SIS69949.2026.11608327"
  },
  {
    id: "rise",
    title: "RISE Research Group",
    description: "Helped curate a 930-image industrial fastener dataset and evaluated YOLO models on clips, rivets, and screws.",
    date: "2026"
  },
  {
    id: "fastener-detection",
    title: "From Detection to Picking",
    description: "Research on evaluating YOLO detectors for robotic manipulation of industrial fasteners. Listed as under review in my November 2026 CV.",
    date: "2026"
  }
];
