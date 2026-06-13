"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, LayoutDashboard, MessageSquare } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center group-hover:scale-105 transition-transform duration-200">
            <Compass className="w-5 h-5 text-primary group-hover:rotate-45 transition-transform duration-300" />
          </div>
          <div>
            <span className="font-extrabold text-foreground tracking-tight text-lg flex items-center gap-1.5">
              MYC <span className="text-primary font-medium text-xs hidden sm:inline-block border-l border-border/40 pl-2">Match your Career</span>
            </span>
          </div>
        </Link>

        {/* Links */}
        <nav className="flex items-center gap-1.5">
          <Link
            href="/analyze"
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              pathname === "/analyze"
                ? "bg-slate-900 border border-border/40 text-foreground"
                : "text-muted-foreground hover:text-foreground hover:bg-slate-900/40"
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            Analyze Resume
          </Link>
          <Link
            href="/chat"
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              pathname === "/chat"
                ? "bg-slate-900 border border-border/40 text-foreground"
                : "text-muted-foreground hover:text-foreground hover:bg-slate-900/40"
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            Coach Chat
          </Link>
        </nav>

        {/* Auth Grouping */}
        <div className="flex items-center gap-4">
          <Link
            href="#"
            className="text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
          >
            Log in
          </Link>
          <Link
            href="#"
            className="px-4.5 py-2 rounded-xl text-xs font-extrabold bg-[#3B82F6] hover:bg-blue-600 text-white transition-all shadow-md shadow-blue-500/10 active:scale-[0.98]"
          >
            Get Started
          </Link>
        </div>
      </div>
    </header>
  );
}
