import type { PortfolioItem } from "../types";

export const items: PortfolioItem[] = [
  {
    id: "wsn-thesis",
    title: "Wireless sensor networks thesis",
    description: "Investigated energy-efficient wireless sensor networks at KUET under Md. Khorshed Alom, with external advisor Dr. Monir Hossen. Combined DBSCAN clustering, synchronized dual-side GRU prediction, and sleep-awake scheduling in a simulated 100 × 100 m sensor field. The framework sustained over 20,000 rounds, avoided 82.24% of transmissions, and achieved 100% packet delivery. Compared network lifetime, energy, latency, and transmission avoidance against LSTM, LMS-LSTM, and unscheduled GRU baselines.",
    date: "2025"
  },
  {
    id: "dgs-wsn",
    title: "DGS-WSN",
    description: "First-author paper, DGS-WSN: A DBSCAN Enabled GRU Based Sleep Scheduling Framework for Energy Efficient Data Transmission in WSNs, with Rifah Tasnia Joita and Md. Khorshed Alom. Published at the 2026 IEEE International Conference on Computing, Communication, Security and Intelligent Systems (IC3SIS), Kerala, India.",
    date: "May 2026",
    url: "https://doi.org/10.1109/IC3SIS69949.2026.11608327"
  },
  {
    id: "rise",
    title: "RISE Research Group",
    description: "Worked with Md Ahsan Kabir to annotate and curate 930 industrial fastener images, convert polygon annotations to YOLO bounding boxes, and audit data quality. Implemented reproducible local comparisons of YOLOv8m, YOLO11m, YOLO12m, and YOLO26m on clip, rivet, and screw detection.",
    date: "2026"
  },
  {
    id: "fastener-detection",
    title: "From Detection to Picking",
    description: "From Detection to Picking: A Task-Grounded Evaluation of YOLO Detectors for Robotic Manipulation of Industrial Fasteners. Co-authored with MAK Kausik, TA Refat, TB Ovi, and MA Kabir. Submitted to the International Journal of Engineering Science and under review as of November 2026.",
    date: "2026"
  }
];
