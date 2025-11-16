import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "@radix-ui/themes/styles.css";
import { Theme } from "@radix-ui/themes";
import Map from "@/components/Map";
import DialogButtons from "@/components/DialogButtons";
import VisualizationBar from "@/components/VisualizationBar";
import { Suspense } from "react";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Athens Urban Analytics",
  description: "Visualizing urban analytics data in Athens, Greece",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <Theme>
          <Suspense>
            <Map />
          </Suspense>
          <Suspense>
            <VisualizationBar />
          </Suspense>
          {children}
          <DialogButtons />
        </Theme>
      </body>
    </html>
  );
}
