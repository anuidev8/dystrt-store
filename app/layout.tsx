import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import Link from "next/link";
import { BagProvider } from "@/components/Bag";
import { Header } from "@/components/Header";
import { introBoot } from "@/lib/intro-boot";
import { Logo } from "@/components/Logo";
import { ResetTest } from "@/components/ResetTest";
import { isLive } from "@/lib/shopify";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], variable: "--next-font-archivo", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
  title: { default: "DY//STRT | Streetwear for the misunderstood", template: "%s | DY//STRT" },
  description: "Tees, hoodies and original artwork from DY//STRT and the No Signal Club. Born in static. Raised in distortion. Worn by the misunderstood.",
};
export const viewport: Viewport = { themeColor: "#101010" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={archivo.variable} suppressHydrationWarning>
      <head>
        <link rel="preload" as="image" href="/intro/designer.webp" type="image/webp" fetchPriority="high" />
      </head>
      <body>
        <script dangerouslySetInnerHTML={{ __html: introBoot }} />
        <BagProvider>
          <div className="stage">
            <a className="skip" href="#content">Skip to content</a>
            <div className="bar">{isLive ? "The No Signal Club is free to join" : "Test store. Prices are examples and nothing is charged."}</div>
            <Header test={!isLive} />
            {children}
            <footer className="pad">
              <Link className="logo" href="/" aria-label="DY//STRT home" style={{ textDecoration: "none" }}><Logo /></Link>
              <nav aria-label="Footer"><Link href="/shop">Shop</Link><Link href="/tee-lab">Tee Lab</Link><Link href="/story">Our story</Link><Link href="/club">No Signal Club</Link><Link href="/share">Share your story</Link><Link href="/journal">Journal</Link><Link href="/policies">Policies</Link></nav>
              <span>Worn by the misunderstood.</span>
              {!isLive && <ResetTest />}
            </footer>
          </div>
        </BagProvider>
      </body>
    </html>
  );
}
