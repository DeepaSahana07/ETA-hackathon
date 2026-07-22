import type { Metadata } from "next";
import { EB_Garamond } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import Navbar from "@/components/Navbar";
import BrandHeader from "@/components/BrandHeader";

const ebGaramond = EB_Garamond({
  variable: "--font-garamond",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AssetMind | Unified Asset & Operations Brain",
  description: "Unified industrial knowledge intelligence, entity resolution, and agentic reasoning substrate.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${ebGaramond.variable} h-full`}
    >
      <body className="h-screen bg-background text-foreground font-sans antialiased flex flex-col overflow-hidden">
        <AppProvider>
          <BrandHeader />
          <Navbar />
          <main className="flex-1 overflow-y-auto p-6">
            {children}
          </main>
        </AppProvider>
      </body>
    </html>
  );
}
