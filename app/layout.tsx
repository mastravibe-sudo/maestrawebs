// Path: app/layout.tsx
import type { Metadata } from "next";
import "./globals.css";
import RootLayoutShell from "./components/RootLayoutShell";

export const metadata: Metadata = {
  title: "MaestraWeb",
  description: "Your site description",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <RootLayoutShell>{children}</RootLayoutShell>
      </body>
    </html>
  );
}