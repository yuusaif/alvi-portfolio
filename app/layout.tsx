import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Saif Alvi · Between Signals",
  description: "Explore Saif Alvi’s work, wireless research, friends, and hobbies on an illustrated canvas set in Dhaka at sunset.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="antialiased">
      <body>{children}</body>
    </html>
  );
}
