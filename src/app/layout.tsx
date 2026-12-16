import type { Metadata, Viewport } from "next";
import { Jost, Montserrat, Noto_Sans_Lao_Looped } from "next/font/google";
import "./globals.css";
import { DeployGuard } from "@/components/site/deploy-guard";

/* Typography — St Hugh's Visual Identity Guidelines (Oct 2026)
 * Headings and key messages: Montserrat Bold. Body text and subheadings: Futura in print; on the web Jost, the open
 * geometric face drawn after Futura, stands in for it (Futura is not licensed for web use here).
 * Lao: the guideline names Boonhome; it is not available as a web font, so Noto Sans Lao Looped (the looped letterforms
 * Lao readers learn) carries Lao text and headings. Lao is not preloaded and carries a Lao-only unicode-range, so English
 * visitors never download it. */
const display = Montserrat({
  variable: "--font-display",
  subsets: ["latin", "latin-ext", "vietnamese"],
  weight: ["500", "600", "700", "800"],
  style: ["normal", "italic"],
  display: "swap",
});

const sans = Jost({
  variable: "--font-sans",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

const lao = Noto_Sans_Lao_Looped({
  variable: "--font-lao",
  subsets: ["lao"],
  display: "swap",
  preload: false,
});

const siteUrl = process.env.APPLICATION_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "St Hugh's College Vientiane — International university pathways from Laos",
    template: "%s — St Hugh's College Vientiane",
  },
  description:
    "St Hugh's College Vientiane is an NCUK Study Centre in Lao PDR offering the International Foundation Year and International Year One, with pathways to universities worldwide.",
  applicationName: "St Hugh's College Vientiane",
  openGraph: { type: "website", siteName: "St Hugh's College Vientiane", locale: "en_GB" },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${lao.variable}`}>
      <body className="min-h-dvh antialiased">
        {children}
        <DeployGuard />
      </body>
    </html>
  );
}
