import type { Metadata } from "next";
import { portfolioData } from "@/data/portfolio";
import "./globals.css";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const metadata: Metadata = {
  title: `${portfolioData.profile.displayName} | ${portfolioData.profile.role}`,
  description: portfolioData.profile.summary,
  icons: {
    icon: `${basePath}/favicon.svg`,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
