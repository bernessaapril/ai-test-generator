import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Test Generator — Powered by MiMo",
  description:
    "AI-powered test generation engine leveraging Xiaomi MiMo's reasoning capabilities. Generate unit tests, integration tests, edge case tests, and performance benchmarks.",
  keywords: [
    "test generation",
    "AI",
    "MiMo",
    "unit tests",
    "integration tests",
    "edge cases",
  ],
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
