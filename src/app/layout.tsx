import type { Metadata } from "next";
import {
  JetBrains_Mono,
  Playfair_Display,
  Plus_Jakarta_Sans,
} from "next/font/google";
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

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-playfair",
  display: "swap",
  adjustFontFallback: true,
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
  adjustFontFallback: true,
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  adjustFontFallback: true,
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ),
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

  const fontVarsClass = [
    playfairDisplay.variable,
    plusJakartaSans.variable,
    jetbrainsMono.variable,
  ].join(" ");

  return (
    <html
      lang="en-IN"
      suppressHydrationWarning
      className={`${fontVarsClass} bg-[#FAF8F5] dark:bg-[#0B0D10]`}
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
      <body className="bg-[#FAF8F5] text-[#111315] dark:bg-[#0B0D10] dark:text-[#F5F3EF]">
        <ThemeProvider>
          <CompareTrayProvider>
            <ToastProvider>
              <PersistentChrome settings={settings}>{children}</PersistentChrome>
            </ToastProvider>
          </CompareTrayProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
