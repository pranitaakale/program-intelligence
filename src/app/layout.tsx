import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mantra4Change PBL Assistant",
  description: "Scaffold for the PBL program intelligence and grant reporting assessment.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
