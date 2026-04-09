import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GLITCHTYPE – Terminal ASCII Art Studio",
  description: "Hacker-style terminal ASCII art renderer. Convert images to glitchy character output.",
  icons: { icon: "/favicon.svg", apple: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
