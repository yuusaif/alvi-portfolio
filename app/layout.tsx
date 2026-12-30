import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Saif Alvi · Between Signals",
  description: "Explore Saif Alvi’s work, wireless research, friends, and hobbies on an illustrated canvas set in Dhaka at sunset.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const fontSource = process.env.APERITIF_SERIF_URL;
  const fontUrl = fontSource ? new URL(fontSource) : null;
  if (fontUrl && fontUrl.protocol !== "https:") {
    throw new Error("APERITIF_SERIF_URL must be an HTTPS URL.");
  }

  return (
    <html lang="en" className="antialiased">
      {fontUrl && (
        <head>
          <style>{`
            @font-face {
              font-family: "Apéritif Serif";
              src: url(${JSON.stringify(fontUrl.href)}) format("woff2");
              font-weight: 400;
              font-display: swap;
            }
          `}</style>
        </head>
      )}
      <body>{children}</body>
    </html>
  );
}
