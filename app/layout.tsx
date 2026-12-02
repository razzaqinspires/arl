import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./profile-studio.css";

export const metadata: Metadata = {
  title: "ARL — Arifi Razzaq Library",
  description:
    "A creator-led social space for visual work, writing, audio, video, and process stories.",
  applicationName: "ARL",
};

export const viewport: Viewport = {
  themeColor: "#17202b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
