import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "se kurwa wymyslil 20 graczy",
  description: "System Zarządzania Turniejem Dead by Daylight",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pl">
      <body className="bg-gray-900 text-white">{children}</body>
    </html>
  );
}
