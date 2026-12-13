import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { EspHubProvider } from "@/context/EspHubContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { GlobalModals } from "@/components/GlobalModals";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "smart-esp — In-Browser ESP32 Studio, Wireless OTA & MCP",
  description:
    "Write C++ firmware in your browser, simulate ESP32 hardware live, and push wireless OTA updates with smart-esp.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#fdfaf6] text-black">
        <EspHubProvider>
          <Suspense fallback={<div className="h-16 border-b-4 border-black bg-white" />}>
            <Navbar />
          </Suspense>
          <main className="flex-1">{children}</main>
          <Footer />
          <GlobalModals />
        </EspHubProvider>
      </body>
    </html>
  );
}
