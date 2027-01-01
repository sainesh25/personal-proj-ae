import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Nunito } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SITE_TITLE } from "@/lib/messages";
import "./globals.css";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display-family",
  display: "swap",
});

const body = Nunito({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-body-family",
  display: "swap",
});

export const metadata: Metadata = {
  title: SITE_TITLE,
  description:
    "A little New Year 2027 surprise for Daddy's Fav Kiddo, with love from daddy.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#210f2c",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
