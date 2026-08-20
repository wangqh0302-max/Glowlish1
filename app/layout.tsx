import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Glowlish｜用影视台词练出英语表达力",
  description: "一分钟影视片段，六关沉浸练习。",
  openGraph: {
    title: "Glowlish Studio",
    description: "30 seconds. Speak with confidence.",
    images: ["/og.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Glowlish Studio",
    description: "30 seconds. Speak with confidence.",
    images: ["/og.png"],
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
