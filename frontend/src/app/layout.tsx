import type { Metadata } from "next";
import "./globals.css";
import { ServiceWorkerRegistration } from "@/components/ServiceWorkerRegistration";

export const metadata: Metadata = {
  title: "iSpeak — Learn • Speak • Go Global",
  description:
    "Premium 100% offline multilingual AI language-learning studio for Spanish, Japanese, Mandarin Chinese, Kiswahili, and French from A1 Beginner to C2 Mastery.",
  manifest: "/manifest.json",
  icons: { icon: "/ispeak-icon.svg", apple: "/ispeak-icon.svg" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased selection:bg-indigo-600/20 selection:text-indigo-900 dark:selection:bg-indigo-400/30 dark:selection:text-white">
        <ServiceWorkerRegistration />
        {children}
      </body>
    </html>
  );
}
