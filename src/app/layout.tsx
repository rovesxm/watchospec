import type { Metadata } from "next";
import { Inter, Newsreader } from "next/font/google";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { CompareTrayProvider } from "@/components/layout/CompareTrayContext";
import { ToastProvider } from "@/components/ui/Toast";
import { getSiteUrl } from "@/lib/env";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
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
  },
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('watchospec-theme');
    var theme = (stored === 'dark' || stored === 'light') ? stored : 'light';
    document.documentElement.setAttribute('data-theme', theme);
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'light');
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-IN"
      suppressHydrationWarning
      className={`${inter.variable} ${newsreader.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <ThemeProvider>
          <CompareTrayProvider>
            <ToastProvider>{children}</ToastProvider>
          </CompareTrayProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
