import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "iSpeak — Offline Multilingual AI Voice Studio",
  description:
    "100% offline Spanish, Japanese, Mandarin Chinese, and Kiswahili language training from A1 Beginner to C2 Professional powered by Google Gemma MoE.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased selection:bg-indigo-500/30">{children}</body>
    </html>
  );
}
