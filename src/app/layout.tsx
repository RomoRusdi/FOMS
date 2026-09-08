import type { Metadata, Viewport } from "next";
import { Inter, Public_Sans } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

// App-wide UI font.
const appFont = Public_Sans({
  variable: "--font-sans-family",
  subsets: ["latin"],
  display: "swap",
  // Guarantees a sans fallback (never an ugly serif) while the webfont loads.
  fallback: ["system-ui", "Segoe UI", "Arial", "sans-serif"],
});

// Kwitansi keeps its previous typeface (Inter), independent of the app font.
const kwitansiFont = Inter({
  variable: "--font-kwitansi",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "FOMS · PT Kecap",
  description:
    "Financial Operation Management System — kwitansi, laporan operasional, dan dashboard keuangan.",
  applicationName: "FOMS",
  appleWebApp: {
    capable: true,
    title: "FOMS",
    statusBarStyle: "default",
  },
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#0f172a",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body
        className={`${appFont.variable} ${kwitansiFont.variable} antialiased`}
      >
        {children}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
