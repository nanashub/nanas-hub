import type { Metadata, Viewport } from "next";
// Fonts are bundled with the site (not downloaded from Google during each build).
import "@fontsource/inter/latin-300.css";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter/latin-700.css";
import "@fontsource/cormorant-garamond/latin-400.css";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-600.css";
import "@fontsource/cormorant-garamond/latin-700.css";
import "./globals.css";
import InstallPrompt from "@/components/InstallPrompt";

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
    <html lang="en">
      <body className="font-sans antialiased bg-[#F5EDE6] text-[#2A2521]">
        {children}
        <InstallPrompt />
      </body>
    </html>
  );
}