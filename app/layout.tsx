import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NetPath Practical",
  description: "Ruang belajar jaringan pribadi.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body>{children}</body></html>;
}
