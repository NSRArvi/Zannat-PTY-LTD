"use client";

import Image from "next/image";
import Link from "next/link";
import { HelpCircle } from "lucide-react";
import logo from "@/public/logo.png";

export default function OnboardingHeader({ onSaveAndExit, isSaving }) {
  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        <Link href="/" className="inline-flex items-center">
          <Image
            src={logo}
            alt="Zannat Logo"
            width={120}
            height={40}
            priority
            style={{ height: "auto" }}
            className="w-[120px] object-contain"
          />
        </Link>

        <div className="flex items-center gap-4 sm:gap-6">
          <Link
            href="#"
            className="hidden sm:inline-flex items-center gap-1.5 text-sm text-text-primary hover:text-text-dark transition-colors font-medium"
          >
            <HelpCircle className="w-4 h-4" />
            <span>Need help? Contact Support</span>
          </Link>

          <button
            type="button"
            onClick={onSaveAndExit}
            disabled={isSaving}
            className="px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-sm font-semibold text-text-dark transition-colors cursor-pointer disabled:opacity-60"
          >
            {isSaving ? "Saving..." : "Save & Exit"}
          </button>
        </div>
      </div>
    </header>
  );
}
