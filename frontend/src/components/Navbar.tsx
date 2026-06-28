"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { LogOut, User, ShieldCheck, LayoutDashboard } from "lucide-react";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";

export default function Navbar() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith("/#")) {
      e.preventDefault();
      const targetId = href.substring(2);
      if (pathname === "/") {
        const el = document.getElementById(targetId);
        if (el) {
          // Adjust for fixed navbar height
          const y = el.getBoundingClientRect().top + window.scrollY - 64; 
          window.scrollTo({ top: y, behavior: 'smooth' });
        }
      } else {
        sessionStorage.setItem("scrollTarget", targetId);
        router.push("/");
      }
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#E6D5C3] bg-[#FFFBF3]/95 backdrop-blur supports-[backdrop-filter]:bg-[#FFFBF3]/60 shadow-sm">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">

        {/* Logo */}
        <Link href="/" className="flex items-center space-x-2 group">
          <span className="font-extrabold text-xl text-amber-900 tracking-tight group-hover:text-amber-700 transition-colors">
            Frame<span className="text-amber-500">Studio</span>
          </span>
        </Link>

        {/* Nav Links */}
        <nav className="hidden md:flex items-center space-x-1 text-sm font-medium">
          <Link href="/#about" onClick={(e) => handleNavClick(e, "/#about")} className="px-3 py-2 rounded-lg text-amber-900 hover:bg-amber-100 transition-colors">
            About
          </Link>
          <Link href="/frames" className="px-3 py-2 rounded-lg text-amber-900 hover:bg-amber-100 transition-colors">
            Frames
          </Link>
          <Link href="/#how-it-works" onClick={(e) => handleNavClick(e, "/#how-it-works")} className="px-3 py-2 rounded-lg text-amber-900 hover:bg-amber-100 transition-colors">
            How It Works
          </Link>
          <Link href="/#testimonials" onClick={(e) => handleNavClick(e, "/#testimonials")} className="px-3 py-2 rounded-lg text-amber-900 hover:bg-amber-100 transition-colors">
            Testimonials
          </Link>
          <Link href="/contact" className="px-3 py-2 rounded-lg text-amber-900 hover:bg-amber-100 transition-colors">
            Contact
          </Link>

          {user?.role === "admin" && (
            <Link
              href="/admin"
              className="px-4 py-2 rounded-lg text-amber-900 hover:bg-amber-100 transition-colors flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4 text-amber-600" />
              Admin Panel
            </Link>
          )}
        </nav>

        {/* Auth Area */}
        <div className="flex items-center gap-3">
          {user ? (
            <div className="relative">
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 pl-3 pr-4 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 transition-colors text-sm font-semibold text-amber-900"
              >
                <div className="w-7 h-7 rounded-full bg-amber-800 text-white flex items-center justify-center text-xs font-bold shrink-0">
                  {user.full_name.charAt(0).toUpperCase()}
                </div>
                <span className="hidden sm:block max-w-[120px] truncate">{user.full_name}</span>
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-amber-100 py-1 z-50">
                  <div className="px-4 py-3 border-b border-amber-100">
                    <p className="text-xs text-amber-800/60 font-medium uppercase tracking-wide">Signed in as</p>
                    <p className="text-sm font-bold text-amber-900 truncate">{user.email}</p>
                    <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full font-semibold ${
                      user.role === "admin" ? "bg-amber-100 text-amber-800" : "bg-blue-100 text-blue-800"
                    }`}>
                      {user.role === "admin" ? "Admin" : "Customer"}
                    </span>
                  </div>

                  {user.role === "admin" && (
                    <Link
                      href="/admin"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2.5 text-sm text-amber-900 hover:bg-amber-50 transition-colors"
                    >
                      <LayoutDashboard className="w-4 h-4" />
                      Admin Dashboard
                    </Link>
                  )}

                  {user.role === "customer" && (
                    <Link
                      href="/my-orders"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2.5 text-sm text-amber-900 hover:bg-amber-50 transition-colors"
                    >
                      <User className="w-4 h-4" />
                      My Orders
                    </Link>
                  )}

                  <button
                    onClick={() => { setMenuOpen(false); logout(); }}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="px-4 py-2 text-sm font-semibold text-amber-900 hover:bg-amber-100 rounded-lg transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="px-4 py-2 text-sm font-bold text-white bg-amber-900 rounded-lg hover:bg-amber-950 transition-colors shadow-sm"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Click outside to close */}
      {menuOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
      )}
    </header>
  );
}
