import "./globals.css";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "校園智慧租借平台", description: "學校場地與器材租借管理" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-Hant"><body>{children}</body></html>;
}
