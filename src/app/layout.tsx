import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import "./globals.css";
import { DemoModeBanner } from "@/components/demo-banner";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "VERICORE FINANCIAL | Payment Method & Business Risk Verification",
  description:
    "Verify payment methods, evaluate business credentials, and manage verification requests through one secure institutional platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistMono.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-white text-[#1A202C] font-sans">
        <DemoModeBanner />
        <div className="flex-1 flex flex-col">{children}</div>
      </body>
    </html>
  );
}
