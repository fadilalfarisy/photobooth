import type { Metadata, Viewport } from "next";
import { Lora, Onest } from "next/font/google";
import { MotionProvider } from "@/components/motion";
import { SessionProvider } from "@/session";
import { DemoMenu } from "./_demo/demo-menu";
import "./globals.css";

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const onest = Onest({
  variable: "--font-onest",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Photobooth",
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
    <html lang="id" className={`${lora.variable} ${onest.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <SessionProvider>
          <MotionProvider>
            {children}
            <DemoMenu />
          </MotionProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
