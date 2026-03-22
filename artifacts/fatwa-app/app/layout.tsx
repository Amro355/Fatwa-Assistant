import type { Metadata } from "next";
import { Cairo, Scheherazade_New } from "next/font/google";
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

const scheherazade = Scheherazade_New({
  subsets: ["arabic"],
  weight: ["400", "700"],
  variable: "--font-scheherazade",
  display: "swap",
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
    <html lang="ar" dir="rtl" className={`${cairo.variable} ${scheherazade.variable}`} suppressHydrationWarning>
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
