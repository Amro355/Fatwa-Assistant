import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getSettings } from "@/lib/queries";
import { ThemeProvider } from "@/components/ThemeProvider";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
  display: "swap",
});

/* Scheherazade New — self-hosted for full Arabic Unicode coverage.
   Covers ﷺ (U+FDFA) and all Arabic Presentation Forms that Cairo lacks.
   next/font/local handles preloading and correct URL resolution in all environments. */
const scheherazade = localFont({
  src: [
    {
      path: "../public/fonts/scheherazade-400.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/scheherazade-700.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-scheherazade",
  display: "swap",
  preload: true,
});

export const metadata: Metadata = {
  title: "موسوعة الفتاوى الإسلامية",
  description: "مرجع شامل للفتاوى الإسلامية والأبحاث الشرعية",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSettings().catch(() => ({} as Record<string, string>));
  const siteName = settings.site_name || "موسوعة الفتاوى الإسلامية";
  const disclaimer = settings.disclaimer;

  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${cairo.variable} ${scheherazade.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Apply stored theme before first paint — prevents flash of wrong theme */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'){document.documentElement.classList.add('dark');}else if(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches){document.documentElement.classList.add('dark');}}catch(e){}})();`,
          }}
        />
      </head>
      <body>
        <ThemeProvider>
          <Header siteName={siteName} />
          <main className="min-h-[60vh]">{children}</main>
          <Footer siteName={siteName} disclaimer={disclaimer} />
        </ThemeProvider>
      </body>
    </html>
  );
}
