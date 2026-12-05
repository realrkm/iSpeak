import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";
import { ServiceWorkerRegistration } from "@/components/ServiceWorkerRegistration";

/* next/font downloads these at BUILD time and serves them from your own origin,
   so the app still works 100% offline at runtime. */
const inter = Inter({
  subsets: ["latin", "latin-ext", "vietnamese"],
  variable: "--font-inter",
  display: "swap",
});
const manrope = Manrope({
  subsets: ["latin", "latin-ext"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: "iSpeak — Learn • Speak • Go Global",
  description:
    "Premium 100% offline multilingual AI language-learning studio for Spanish, Japanese, Mandarin Chinese, Kiswahili, and French from A1 Beginner to C2 Mastery.",
  manifest: "/manifest.json",
  icons: { icon: "/ispeak-icon.svg", apple: "/ispeak-icon.svg" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f7f8" },
    { media: "(prefers-color-scheme: dark)", color: "#090e12" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${manrope.variable}`} suppressHydrationWarning>
      <body className="antialiased selection:bg-brand-600/20 selection:text-brand-950 dark:selection:bg-brand-400/30 dark:selection:text-white">
        <ServiceWorkerRegistration />
        {children}
      </body>
    </html>
  );
}
