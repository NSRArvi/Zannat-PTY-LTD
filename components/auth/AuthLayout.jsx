"use client";

import Image from "next/image";
import Link from "next/link";
import { Workflow, Landmark, ShieldCheck } from "lucide-react";
import logo from "@/public/logo.png";

const defaultFeatures = [
  {
    icon: Workflow,
    text: "Scenarios & customer proposals",
  },
  {
    icon: Landmark,
    text: "Lender products & requirements",
  },
  {
    icon: ShieldCheck,
    text: "Compliance & commission tracking",
  },
];

export default function AuthLayout({
  children,
  badge = "Zannat Broker Portal",
  headline = "One workspace to move every deal from opportunity to settlement.",
  subtitle = "Receive customer scenarios, work with lenders and track compliance and commission — all in one secure portal.",
  features = defaultFeatures,
  bottomCard,
}) {
  return (
    <div className="min-h-screen flex bg-white font-sans">
      {/* Left Panel - Common Brand & Feature Showcase */}
      <div className="hidden lg:flex lg:w-[44%] relative overflow-hidden bg-gradient-to-br from-[#7e95f9] via-[#5d7af2] to-[#4363ea] text-white flex-col justify-between p-12 xl:p-16">
        {/* Decorative background circles */}
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-white/10 pointer-events-none" />
        <div className="absolute -bottom-32 -left-24 w-96 h-96 rounded-full bg-white/10 pointer-events-none" />

        {/* Top Content */}
        <div className="relative z-10 space-y-6 mt-6">
          <span className="inline-block px-4 py-1.5 rounded-full bg-white/15 text-xs font-medium tracking-wide backdrop-blur-xs">
            {badge}
          </span>

          <h1 className="text-4xl xl:text-[42px] font-bold leading-[1.15] tracking-tight">
            {headline}
          </h1>

          <p className="text-white/85 text-sm xl:text-base leading-relaxed max-w-md">
            {subtitle}
          </p>
        </div>

        {/* Middle Feature List */}
        <div className="relative z-10 space-y-5 my-8">
          {features.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={idx} className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <span className="text-sm xl:text-base font-medium text-white/95">
                  {item.text}
                </span>
              </div>
            );
          })}
        </div>

        {/* Bottom Card (Default: This month on Zannat) */}
        {bottomCard ? (
          <div className="relative z-10">{bottomCard}</div>
        ) : (
          <div className="relative z-10 bg-white/10 border border-white/15 rounded-2xl p-6 backdrop-blur-xs">
            <p className="text-xs text-white/80 font-medium mb-4">
              This month on Zannat
            </p>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-2xl xl:text-3xl font-bold leading-none">
                  248
                </p>
                <p className="text-xs text-white/80 mt-1.5">Scenarios</p>
              </div>
              <div>
                <p className="text-2xl xl:text-3xl font-bold leading-none">
                  36
                </p>
                <p className="text-xs text-white/80 mt-1.5">Applications</p>
              </div>
              <div>
                <p className="text-2xl xl:text-3xl font-bold leading-none">
                  $48.2k
                </p>
                <p className="text-xs text-white/80 mt-1.5">
                  Pending commission
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex flex-col justify-between p-6 sm:p-10 lg:px-16 lg:py-10">
        {/* Top Logo */}
        <div>
          <Link href="/" className="inline-block">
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
        </div>

        {/* Center Content */}
        <div className="w-full max-w-[440px] mx-auto my-auto py-8">
          {children}
        </div>

        {/* Bottom Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-text-primary">
          <p>© 2026 Zannat Pty Ltd</p>
          <div className="flex items-center gap-2">
            <Link href="#" className="hover:text-text-dark transition-colors">
              Privacy
            </Link>
            <span>·</span>
            <Link href="#" className="hover:text-text-dark transition-colors">
              Terms
            </Link>
            <span>·</span>
            <Link href="#" className="hover:text-text-dark transition-colors">
              Support
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
