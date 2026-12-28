import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#FAF7F2",
};

export const metadata: Metadata = {
  title: "VaaniKavach — Mock Exam for Voice Bots",
  description:
    "Test voice bots with AI-generated customer calls before they talk to real people. Built with Sarvam Bulbul v4 Pro, Saaras v4, Sarvam 105B, and Sarvam Prism.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="font-[family-name:var(--font-inter)] bg-[#FAF7F2] text-[#0F0E0D] selection:bg-[#0F0E0D] selection:text-[#FAF7F2]">
        {children}
      </body>
    </html>
  );
}
