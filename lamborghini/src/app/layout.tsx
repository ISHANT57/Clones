import type { Metadata } from "next";
import localFont from "next/font/local";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getSite } from "@/lib/content";
import "./globals.css";

const lambotype = localFont({
  src: "./fonts/Lambotype-Variable.woff2",
  variable: "--font-lambo",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
  title: "Automobili Lamborghini",
  description: "Lamborghini models, news and more.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const site = getSite();
  return (
    <html lang="en" className={`${lambotype.variable} antialiased`}>
      <body className="min-h-screen flex flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-accent focus:text-black focus:px-4 focus:py-2"
        >
          Go to content
        </a>
        <Header logo={site.logo} menu={site.menu} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer site={site} />
      </body>
    </html>
  );
}
