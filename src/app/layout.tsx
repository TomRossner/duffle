import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { Geist, Geist_Mono, Heebo, Rubik } from "next/font/google";
import { CookieNotice } from "@/components/cookie-notice";
import { ServiceWorker } from "@/components/service-worker";
import { OfflineCopyGuard } from "@/components/offline-saver";
import { SheetDrag } from "@/components/sheet-drag";
import { dirOf } from "@/i18n/config";
import { I18nProvider } from "@/i18n/client";
import { getLocale } from "@/i18n/server";
import { isTheme, THEME_COLORS, THEME_COOKIE, themeAttribute, type Theme } from "@/lib/theme";
import "./globals.css";

// Cyrillic too, for Russian. The browser only downloads the parts a page's text uses.
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "latin-ext", "cyrillic"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin", "cyrillic"],
});

// Geist has no Hebrew letters; Heebo fills them in. It's listed first, but its faces only cover Hebrew
// (and no fallback face is generated), so everything else still uses Geist. Not preloaded, since only
// Hebrew pages need it.
const heebo = Heebo({
  variable: "--font-hebrew",
  subsets: ["hebrew"],
  preload: false,
  adjustFontFallback: false,
  fallback: [],
});

// Rounded, friendly headings that echo the logo's lettering. Covers Latin, Cyrillic and Hebrew.
const rubik = Rubik({
  variable: "--font-rubik",
  subsets: ["latin", "latin-ext", "cyrillic", "hebrew"],
});

/** The theme chosen on the profile page, or "system" to follow the device. */
async function getTheme(): Promise<Theme> {
  const saved = (await cookies()).get(THEME_COOKIE)?.value;
  return isTheme(saved) ? saved : "system";
}

export async function generateViewport(): Promise<Viewport> {
  const forced = themeAttribute(await getTheme());
  return {
    themeColor: forced
      ? THEME_COLORS[forced]
      : [
          { media: "(prefers-color-scheme: light)", color: THEME_COLORS.light },
          { media: "(prefers-color-scheme: dark)", color: THEME_COLORS.dark },
        ],
    viewportFit: "cover",
  };
}

const description = "Plan a shared trip: map, weather, schedule, money, documents, and packing.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.AUTH_URL ?? "http://localhost:3000"),
  title: "Packstork",
  description,
  applicationName: "Packstork",
  appleWebApp: { capable: true, title: "Packstork", statusBarStyle: "default" },
  openGraph: {
    type: "website",
    siteName: "Packstork",
    title: "Packstork",
    description,
  },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = await getLocale();
  const theme = await getTheme();
  // Only whether a session cookie is there (as in src/proxy.ts): without one, the offline copy is wiped.
  const jar = await cookies();
  const signedIn = Boolean(jar.get("authjs.session-token")?.value || jar.get("__Secure-authjs.session-token")?.value);
  return (
    <html
      lang={locale}
      data-theme={themeAttribute(theme)}
      dir={dirOf(locale)}
      className={`${geistSans.variable} ${geistMono.variable} ${heebo.variable} ${rubik.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <I18nProvider locale={locale}>
          {children}
          <CookieNotice />
          <SheetDrag />
          <ServiceWorker />
          <OfflineCopyGuard signedIn={signedIn} />
        </I18nProvider>
      </body>
    </html>
  );
}
