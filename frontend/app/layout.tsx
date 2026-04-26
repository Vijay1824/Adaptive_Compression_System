import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Adaptive Compression System",
  description:
    "AI-assisted adaptive compression benchmark and recommendation engine with ML-powered algorithm selection.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#0a0a0f] text-slate-100">
        {/* ── Navigation ── */}
        <nav className="sticky top-0 z-50 border-b border-white/12 bg-[rgba(10,10,15,0.82)] backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-linear-to-br from-indigo-500 to-violet-500 text-sm font-bold text-white shadow-lg shadow-indigo-500/20">
                AC
              </div>
              <span className="text-sm font-semibold text-slate-200 group-hover:text-white transition-colors">
                Adaptive Compression
              </span>
            </Link>

            <div className="flex items-center gap-1">
              <Link
                href="/"
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-200 transition-all hover:bg-white/10 hover:text-white"
              >
                Dashboard
              </Link>
              <Link
                href="/training"
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-200 transition-all hover:bg-white/10 hover:text-white"
              >
                Training Lab
              </Link>
            </div>
          </div>
        </nav>

        {/* ── Main Content ── */}
        <div className="relative flex-1">{children}</div>
      </body>
    </html>
  );
}
