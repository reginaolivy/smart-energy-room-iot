import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Smart Energy Room — Dashboard IoT ESP32",
  description:
    "Pemantauan dan regulasi energi ruangan berbasis ESP32 secara real-time melalui WebSocket lokal.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full bg-[#f8f9fa] text-zinc-900">{children}</body>
    </html>
  );
}
