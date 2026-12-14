"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import AuthLayout from "@/components/auth/AuthLayout";

export default function SuspendedPage() {
  const router = useRouter();

  const handleSignOut = () => {
    try {
      localStorage.removeItem("user_role");
      localStorage.removeItem("user_email");
    } catch {
      // ignore
    }
    router.push("/");
  };

  return (
    <AuthLayout>
      <div className="space-y-6">
        <div className="w-12 h-12 rounded-full bg-[#fef2f2] flex items-center justify-center text-[#ef4444]">
          <Lock className="w-5 h-5" />
        </div>

        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-text-dark tracking-tight">
            Your account is suspended
          </h2>
          <p className="mt-2 text-sm text-text-primary leading-relaxed">
            Access to the broker portal has been paused by the Zannat team. Your
            scenarios and customers are kept safe.
          </p>
        </div>

        {/* Reason Box */}
        <div className="bg-[#f8f9fa] border border-gray-100 rounded-xl p-4 space-y-1.5">
          <p className="text-xs font-medium text-text-primary">Reason</p>
          <p className="text-sm font-medium text-text-dark leading-relaxed">
            Professional Indemnity insurance expired on 12 Apr 2026. Upload a
            current certificate to restore access.
          </p>
        </div>

        {/* Actions */}
        <div className="space-y-3 pt-1">
          <Link
            href="#"
            className="w-full py-3.5 px-4 rounded-xl shadow-sm text-sm font-semibold text-white bg-gradient-to-r from-[#7c94f8] to-[#4f6bf5] hover:opacity-95 transition-all flex items-center justify-center"
          >
            Contact Support
          </Link>

          <button
            type="button"
            onClick={handleSignOut}
            className="w-full py-3.5 px-4 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-text-dark font-semibold text-sm transition-colors cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>
    </AuthLayout>
  );
}
