import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  applicationName: "PlanV",
  title: {
    default: "PlanV — Smart Planner System",
    template: "%s · PlanV",
  },
  description: "PlanV is a smart planning system that helps you organize tasks, schedules, and goals in one place.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f172a",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="planner" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#f6f7f9] text-slate-900">{children}</body>
    </html>
  );
}
