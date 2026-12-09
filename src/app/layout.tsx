import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter_Tight } from "next/font/google";
import { KioskFullscreen } from "@/components/kiosk-fullscreen";
import { MotionProvider } from "@/components/motion";
import { cn } from "@/lib/utils";
import { SessionProvider } from "@/session";
import { DemoMenu } from "./_demo/demo-menu";
import "./globals.css";

// Instrument Serif untuk judul (hanya ada ketebalan 400), Inter Tight untuk paragraf dan UI.
const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
});
const interTight = Inter_Tight({ subsets: ["latin"], variable: "--font-inter-tight" });

export const metadata: Metadata = {
  title: "you and me",
  description: "Prototipe photobooth self-service",
};

// Kiosk: cegah zoom tidak sengaja di layar sentuh.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#30050E",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={cn("dark h-full font-sans antialiased", instrumentSerif.variable, interTight.variable)}>
      <body className="flex min-h-full flex-col">
        <SessionProvider>
          <MotionProvider>
            {children}
            <DemoMenu />
            <KioskFullscreen />
          </MotionProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
