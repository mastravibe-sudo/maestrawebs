"use client";

import { usePathname } from "next/navigation";
import Header from "@/app/components/header";
import Footer from "@/app/components/footer";

export default function RootLayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const showShell = !pathname.startsWith("/admin");

  return (
    <>
      {showShell && <Header />}
      {children}
      {showShell && <Footer />}
    </>
  );
}