import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Instrument_Serif, Sofia_Sans, Sofia_Sans_Extra_Condensed } from "next/font/google";
import { profile } from "@/content/portfolio";
import "./globals.css";

const sofia = Sofia_Sans({ variable: "--font-sofia", subsets: ["latin"] });
const sofiaCondensed = Sofia_Sans_Extra_Condensed({
  variable: "--font-sofia-condensed",
  subsets: ["latin"],
});

// Borrowed from the projects, so each one is announced in its own voice.
const bodoni = Bodoni_Moda({ variable: "--font-bodoni", subsets: ["latin"] });
const instrument = Instrument_Serif({
  variable: "--font-instrument",
  weight: "400",
  style: "italic",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: `${profile.firstName} ${profile.lastName}, software engineer`,
  description: profile.description,
};

export const viewport: Viewport = { themeColor: "#000000", colorScheme: "dark" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sofia.variable} ${sofiaCondensed.variable} ${bodoni.variable} ${instrument.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
