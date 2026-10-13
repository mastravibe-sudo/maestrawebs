// path: app/components/header.tsx
"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const pathname = usePathname();
  const whitePages = ["/aboutUs", "/services", "/projects", "/ourTeam", "/careers"];
  const isWhitePage = whitePages.includes(pathname);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${isWhitePage
          ? "bg-white shadow-md border-b border-gray-200"
          : scrolled
            ? "bg-black/70 backdrop-blur-2xl shadow-2xl border-b border-white/10"
            : "bg-transparent"
        }`}
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between">

          {/* Logo */}
          <Link href="/home" className="flex items-center group">
            <img
              src="/imag/image1.png"
              alt="MESTRA Logo"
              className="h-20 sm:h-20 w-auto transition-transform group-hover:scale-105 duration-300"
            />
          </Link>

          {/* Desktop Menu */}
          <nav className="hidden md:flex items-center gap-10 text-sm font-medium">
            {[
              { name: "About Us", href: "/aboutUs" },
              { name: "Services", href: "/services" },
              { name: "Projects", href: "/projects" },
              { name: "Our Team", href: "/ourTeam" },
              { name: "Careers", href: "/careers" },
            ].map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={`relative py-2 transition-all duration-300 group ${isWhitePage
                    ? "text-gray-700 hover:text-[#0A66C2]"
                    : "text-white/90 hover:text-white"
                  }`}
              >
                {item.name}
                <span
                  className={`absolute left-0 -bottom-1 h-[2.5px] bg-[#0A66C2] rounded-full transition-all duration-300 ${pathname === item.href ? "w-full" : "w-0 group-hover:w-full"
                    }`}
                />
              </Link>
            ))}
          </nav>

          {/* Desktop Log in + Contact */}
          <div className="hidden md:flex items-center gap-5">
            <Link href="/auth/login" className={`text-sm font-medium transition-all duration-300 ${isWhitePage ? "text-gray-700 hover:text-[#0A66C2]" : "text-white/90 hover:text-white"}`}>Log in</Link>
            <Link href="/contact">
              <button className="rounded-full px-6 py-2 text-sm font-semibold text-blue-500 border border-blue-400 bg-white shadow-lg hover:bg-blue-400 hover:text-white cursor-pointer hover:scale-105 transition-all">
                CONTACT
              </button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className={`md:hidden p-2 rounded-xl transition-all ${isWhitePage ? "text-gray-700" : "text-white"
              }`}
            aria-label="Toggle Menu"
          >
            {menuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden py-8 border-t border-white/10 bg-black/90 backdrop-blur-2xl">
            <div className="flex flex-col space-y-6 px-4">
              {[
                { name: "About Us", href: "/aboutUs" },
                { name: "Services", href: "/services" },
                { name: "Projects", href: "/projects" },
                { name: "Our Team", href: "/ourTeam" },
                { name: "Careers", href: "/careers" },
              ].map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="block text-lg text-white/90 hover:text-white py-2 transition-all"
                  onClick={() => setMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ))}

              <Link href="/auth/login" onClick={() => setMenuOpen(false)} className="block text-lg text-white/90 hover:text-white py-2 transition-all">Log in</Link>

              <Link href="/contact" onClick={() => setMenuOpen(false)}>
                <button className="w-full mt-6 rounded-full py-4 text-base font-semibold bg-blue-600 text-white hover:bg-blue-700 active:scale-95 transition-all">
                  CONTACT
                </button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;