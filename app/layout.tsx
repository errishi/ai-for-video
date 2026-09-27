import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import Providers from "@/components/Providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Kriti® \\ Studio — Digital Experiences & AI Video Studio",
  description: "Kriti® Studio is an elite Indian design & generative AI video studio creating digital experiences that connect, scale and perform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#070709] text-white selection:bg-[#FF5A36] selection:text-white">
        <Providers>
          {children}
        </Providers>
        <Toaster theme="dark" position="bottom-right" />
      </body>
    </html>
  );
}

