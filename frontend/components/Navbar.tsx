"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, LayoutDashboard, MessageSquare } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center">
            <Compass className="w-4.5 h-4.5 text-blue-600" />
          </div>
          <div>
            <span className="font-bold text-slate-800 tracking-tight text-base flex items-center gap-1.5">
              MYC <span className="text-slate-400 font-normal text-xs hidden sm:inline-block border-l border-slate-200 pl-2">Match your Career</span>
            </span>
          </div>
        </Link>

        {/* Auth Grouping */}
        <div className="flex items-center gap-4">
          <Link
            href="#"
            className="text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
          >
            Log in
          </Link>
          <Link
            href="#"
            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-all shadow-sm"
          >
            Get Started
          </Link>
        </div>
      </div>
    </header>
  );
}
