
// path: app/components/RootLayoutShell.tsx  (replace this one line)
"use client";
import { usePathname } from "next/navigation";
import Header from "@/app/components/header";
import Footer from "@/app/components/footer";

const HIDDEN_SHELL_PREFIXES = ["/admin", "/auth", "/dashboard"];
function isShellHidden(pathname: string): boolean {
  return HIDDEN_SHELL_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export default function RootLayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "";
  const showShell = !isShellHidden(pathname);

  return (
    <>
      {showShell && <Header />}
      {children}
      {showShell && <Footer />}
    </>
  );
}