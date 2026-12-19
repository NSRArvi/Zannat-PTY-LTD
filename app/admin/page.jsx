"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  Lock,
  Mail,
  ShieldCheck,
  Users,
} from "lucide-react";
import AuthLayout from "@/components/auth/AuthLayout";
import AuthInput from "@/components/auth/AuthInput";
import { useToast } from "@/components/ui/ToastProvider";
import { getCurrentAdmin, loginAdmin } from "@/lib/api/adminAuth";
import { setAuthSession } from "@/lib/api/client";

const ADMIN_FEATURES = [
  {
    icon: Users,
    text: "Review and approve brokers",
  },
  {
    icon: Activity,
    text: "Verify payments and documents",
  },
  {
    icon: ShieldCheck,
    text: "Every action is recorded in the audit log",
  },
];

export default function AdminLoginPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [blockedAccount, setBlockedAccount] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = {};
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedEmail) {
      errors.email = "Please enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = "Please enter a valid email address.";
    }

    if (!password) {
      errors.password = "Please enter your password.";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setIsLoading(true);

    try {
      const res = await loginAdmin({ email: trimmedEmail, password });
      const user = res?.data?.user;

      if (user?.isActive === false || user?.status === "inactive" || user?.status === "blocked") {
        setIsLoading(false);
        setBlockedAccount({
          email: user?.email || trimmedEmail,
          roleLabel: user?.role?.name || "Sub Admin",
        });
        return;
      }

      // Hydrate roles & permissions from /user/me if available
      try {
        const meRes = await getCurrentAdmin();
        if (meRes?.data) {
          const me = meRes.data;
          const perms = Array.isArray(me.permissions)
            ? me.permissions.map((p) => (typeof p === "string" ? p : p.name || p.code))
            : [];
          setAuthSession({
            role: "super_admin",
            user: me,
            email: me.email || trimmedEmail,
            permissions: perms,
          });
        }
      } catch {
        // fallback to login response user
      }

      toast.success("Signed in to Admin Portal.");
      router.push("/dashboard/broker-reviews");
    } catch (err) {
      setIsLoading(false);
      if (
        err?.status === 403 &&
        (err?.message?.toLowerCase().includes("deactivat") ||
          err?.message?.toLowerCase().includes("block") ||
          err?.message?.toLowerCase().includes("suspend"))
      ) {
        setBlockedAccount({
          email: trimmedEmail,
          roleLabel: "Sub Admin",
        });
        return;
      }
      const msg = err?.message || "Incorrect email or password.";
      toast.error(msg);
      if (err?.status === 401) {
        setFieldErrors({
          password: "Check your password and try again.",
        });
      }
    }
  };

  const adminBottomCard = (
    <div className="bg-white/10 border border-white/15 rounded-2xl px-5 py-4 backdrop-blur-xs flex items-center gap-3">
      <Lock className="w-4 h-4 text-white/90 shrink-0" />
      <p className="text-xs sm:text-sm text-white/90 font-medium">
        Authorised Zannat staff only. Access is monitored.
      </p>
    </div>
  );

  return (
    <AuthLayout
      badge="Zannat Admin"
      headline="Run the Zannat platform with confidence."
      subtitle="Approve brokers, verify payments, manage lenders and keep every application on track — all from one secure workspace."
      features={ADMIN_FEATURES}
      bottomCard={adminBottomCard}
    >
      {blockedAccount ? (
        <div className="space-y-6">
          <div className="w-12 h-12 rounded-full bg-[#fef2f2] flex items-center justify-center text-[#ef4444]">
            <Lock className="w-5 h-5" />
          </div>

          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-text-dark tracking-tight">
              Your admin access is blocked
            </h2>
            <p className="mt-2 text-sm text-text-primary leading-relaxed">
              This admin account has been deactivated. Contact the account owner
              to restore access.
            </p>
          </div>

          <div className="bg-[#f8f9fa] border border-gray-100 rounded-xl p-4 space-y-1">
            <p className="text-xs text-text-primary font-medium">Account</p>
            <p className="text-sm font-semibold text-text-dark">
              {blockedAccount.email} · {blockedAccount.roleLabel}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setBlockedAccount(null);
              setPassword("");
            }}
            className="w-full py-3.5 px-4 rounded-xl shadow-sm text-sm font-semibold text-white bg-gradient-to-r from-[#7c94f8] to-[#4f6bf5] hover:opacity-95 transition-all cursor-pointer"
          >
            Back to Sign In
          </button>
        </div>
      ) : (
        <>
          <div className="mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-text-dark tracking-tight">
              Admin Sign In
            </h2>
            <p className="mt-1.5 text-sm text-text-primary">
              For Zannat Super Admin and Sub Admin accounts.
            </p>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit} noValidate>
            <AuthInput
              label="Email Address"
              id="admin-email"
              name="email"
              type="email"
              autoComplete="email"
              icon={Mail}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) {
                  setFieldErrors((prev) => ({ ...prev, email: "" }));
                }
              }}
              placeholder="imran.ali@zannat.com.au"
              error={fieldErrors.email}
            />

            <AuthInput
              label="Password"
              id="admin-password"
              name="password"
              type="password"
              autoComplete="current-password"
              icon={Lock}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: "" }));
                }
              }}
              placeholder="••••••••••••"
              error={fieldErrors.password}
            />

            <div className="flex items-center justify-between text-xs sm:text-sm pt-0.5">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  defaultChecked
                  className="w-4 h-4 rounded text-primary accent-[#4f6bf5] focus:ring-primary border-gray-300 cursor-pointer"
                />
                <span className="text-text-dark font-medium">Remember me</span>
              </label>

              <Link
                href="/forgot-password"
                className="font-semibold text-primary hover:text-blue-600 transition-colors"
              >
                Forgot password?
              </Link>
            </div>

            <div className="pt-1">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 px-4 rounded-xl shadow-sm text-sm font-semibold text-white bg-gradient-to-r from-[#7c94f8] to-[#4f6bf5] hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all disabled:opacity-70 cursor-pointer"
              >
                {isLoading ? "Signing in..." : "Sign In"}
              </button>
            </div>
          </form>

          <div className="mt-7 pt-6 border-t border-gray-100 text-center text-xs sm:text-sm text-text-primary">
            Admin accounts are created by the Super Admin.
          </div>
        </>
      )}
    </AuthLayout>
  );
}
