import type { Metadata } from "next";
import Script from "next/script";
import { Fraunces, Inter, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { getSiteUrl } from "@/lib/env";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { CompareTrayProvider } from "@/components/layout/CompareTrayContext";
import { PersistentChrome } from "@/components/layout/PersistentChrome";
import { ToastProvider } from "@/components/ui/Toast";
import { getSiteSettings } from "@/lib/data/site-settings";
import {
  buildSecondaryGoogleFontsHref,
  buildThemeStudioCssRules,
} from "@/lib/domain/theme-studio";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-fraunces",
  display: "swap",
  adjustFontFallback: true,
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
  adjustFontFallback: true,
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  adjustFontFallback: true,
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "WatchoSpec — Know Your Watch. Compare Smarter. Buy Better.",
    template: "%s | WatchoSpec India",
  },
  description:
    "WatchoSpec is India's editorial watch catalogue, specification comparison engine, review journal, and watch marketplace.",
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "WatchoSpec",
    title: "WatchoSpec — Know Your Watch. Compare Smarter. Buy Better.",
    description:
      "Verified horological specs, objective watch comparisons, and transparent Indian retail context.",
    images: [
      {
        url: "/api/og",
        width: 1200,
        height: 630,
        alt: "WatchoSpec — Know Your Watch",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "WatchoSpec — Know Your Watch. Compare Smarter. Buy Better.",
    description:
      "India's horological specification reference, green-bar comparison engine, and pre-owned watch marketplace.",
    images: ["/api/og"],
  },
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('watchospec-theme');
    var theme = (stored === 'dark' || stored === 'light') ? stored : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'light');
    document.documentElement.classList.remove('dark');
  }
})();
`;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { settings } = await getSiteSettings();
  const studioCss = buildThemeStudioCssRules(settings.theme_studio);
  const secondaryFontsHref = buildSecondaryGoogleFontsHref(
    settings.theme_studio
  );

  const fontVarsClass = `${fraunces.variable} ${inter.variable} ${jetbrainsMono.variable}`;
  const cuelinksId = (
    process.env.NEXT_PUBLIC_CUELINKS_ID?.trim() || "342000"
  ).replace(/[^0-9A-Za-z_-]/g, "");
  const umamiWebsiteId = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID?.trim();

  return (
    <html
      lang="en-IN"
      suppressHydrationWarning
      className={`${fontVarsClass} bg-[#F6F3EC] dark:bg-[#101815]`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {secondaryFontsHref && (
          <>
            <link rel="preconnect" href="https://fonts.googleapis.com" />
            <link
              rel="preconnect"
              href="https://fonts.gstatic.com"
              crossOrigin="anonymous"
            />
            <link rel="stylesheet" href={secondaryFontsHref} />
          </>
        )}
        <style
          id="watchospec-theme-studio"
          dangerouslySetInnerHTML={{ __html: studioCss }}
        />
      </head>
      <body className="bg-[#F6F3EC] text-[#1F2A2E] dark:bg-[#101815] dark:text-[#EDE8DC]">
        <ThemeProvider>
          <CompareTrayProvider>
            <ToastProvider>
              <PersistentChrome settings={settings}>{children}</PersistentChrome>
            </ToastProvider>
          </CompareTrayProvider>
        </ThemeProvider>
        <Analytics />
        <SpeedInsights />
        {umamiWebsiteId && (
          <script
            defer
            src="https://cloud.umami.is/script.js"
            data-website-id={umamiWebsiteId}
          />
        )}
        <Script id="cuelinks-auto-affiliate" strategy="afterInteractive">
          {`window.cId = ${JSON.stringify(cuelinksId)};
(function(d, t) {
  var s = d.createElement(t);
  s.type = 'text/javascript';
  s.async = true;
  s.src = 'https://cdn0.cuelinks.com/js/cuelinksv2.js';
  (d.body || d.head).appendChild(s);
}(document, 'script'));`}
        </Script>
      </body>
    </html>
  );
}
