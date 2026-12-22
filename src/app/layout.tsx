import type { Metadata } from "next";
import { Josefin_Sans } from "next/font/google";
import { Providers } from "@/component/providers";
import "./globals.css";

const josefinSans = Josefin_Sans({
  variable: "--font-josefin-sans",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: "Todo — make room for what matters",
  description: "Simple, secure to-do lists that stay in sync wherever you go.",
  metadataBase: new URL(
    process.env.BETTER_AUTH_URL || "http://localhost:3000",
  ),
  openGraph: {
    title: "Todo — make room for what matters",
    description: "Simple, secure to-do lists that stay in sync wherever you go.",
    type: "website",
    images: [
      {
        url: "/social_preview.jpg",
        width: 1200,
        height: 630,
        alt: "CivicAI team to-do app",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Todo — make room for what matters",
    description: "Simple, secure to-do lists that stay in sync wherever you go.",
    images: ["/social_preview.jpg"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={josefinSans.variable}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
