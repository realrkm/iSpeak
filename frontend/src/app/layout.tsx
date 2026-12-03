import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "iSpeak — Learn • Speak • Go Global",
  description:
    "Premium 100% offline multilingual AI language-learning studio for Spanish, Japanese, Mandarin Chinese, Kiswahili, and French from A1 Beginner to C2 Mastery.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased selection:bg-indigo-600/20 selection:text-indigo-900 dark:selection:bg-indigo-400/30 dark:selection:text-white">
        {children}
      </body>
    </html>
  );
}
