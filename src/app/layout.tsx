import type { Metadata } from "next";
import "./globals.css";
import { DemoModeBanner } from "@/components/demo-banner";

export const metadata: Metadata = {
  title: "BOA | Payment Method & Business Risk Verification",
  description:
    "Verify payment methods, evaluate business credentials, and manage verification requests through one secure institutional platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col bg-white text-[#1A202C] font-sans">
        <DemoModeBanner />
        <div className="flex-1 flex flex-col">{children}</div>
      </body>
    </html>
  );
}
