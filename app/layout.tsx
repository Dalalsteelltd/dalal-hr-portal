import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sunnybell Ltd - HR Portal",
  description: "Employee management portal for Sunnybell",
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
