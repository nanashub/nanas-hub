import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import InstallPrompt from "@/components/InstallPrompt";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Nana's Hub — Find your maintenance professional nearby",
  description:
    "The UK's home for Black hair, beauty, and grooming pros. Braids, barbering, lashes, brows, nails, skincare — book with someone who gets you.",
  applicationName: "Nana's Hub",
  appleWebApp: {
    capable: true,
    title: "Nana's Hub",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#FBF8F5",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${inter.variable}`}>
      <body className="font-sans antialiased bg-[#F5EDE6] text-[#2A2521]">
        {children}
        <InstallPrompt />
      </body>
    </html>
  );
}