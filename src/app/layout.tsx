import type { Metadata } from "next";
import { Inter, Montserrat, Noto_Sans_Arabic, Noto_Sans_Ethiopic } from "next/font/google";
import { LanguageProvider } from "@/components/LanguageProvider";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import "./globals.css";

const display = Montserrat({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-display", display: "swap" });
const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const ethiopic = Noto_Sans_Ethiopic({ subsets: ["ethiopic"], preload: false, variable: "--font-ethiopic", display: "swap" });
const arabic = Noto_Sans_Arabic({ subsets: ["arabic"], preload: false, variable: "--font-arabic", display: "swap" });

export const metadata: Metadata = {
  title: "Danova Talent and Training PLC | Recruit. Train. Deploy.",
  description: "Licensed Ethiopian recruitment, TVET and pre-departure training, HR software and consultancy. Verified careers abroad and at home, and vetted talent for employers.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning className={`${display.variable} ${sans.variable} ${ethiopic.variable} ${arabic.variable}`}>
      <head>
        {/* Before first paint: skip the brand intro for reduced motion */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("intro-seen")}catch(e){}`,
          }}
        />
      </head>
      <body>
        <LanguageProvider>
          <SmoothScroll>{children}</SmoothScroll>
        </LanguageProvider>
      </body>
    </html>
  );
}
