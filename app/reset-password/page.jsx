"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, Lock } from "lucide-react";
import AuthLayout from "@/components/auth/AuthLayout";
import AuthInput from "@/components/auth/AuthInput";
import { resetBrokerPassword } from "@/lib/api/brokerAuth";
import { useToast } from "@/components/ui/ToastProvider";

function ResetPasswordForm() {
  const router = useRouter();
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const rules = [
    {
      label: "At least 8 characters",
      met: newPassword.length >= 8,
    },
    {
      label: "One uppercase letter",
      met: /[A-Z]/.test(newPassword),
    },
    {
      label: "One number",
      met: /[0-9]/.test(newPassword),
    },
    {
      label: "One special character",
      met: /[^A-Za-z0-9]/.test(newPassword),
    },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};

    if (!newPassword) {
      nextErrors.newPassword = "Please enter a new password.";
    } else if (!rules.every((r) => r.met)) {
      nextErrors.newPassword = "Please meet all password requirements.";
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = "Please confirm your password.";
    } else if (newPassword !== confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    if (!token) {
      toast.error("Missing or invalid password reset token.");
      return;
    }

    setErrors({});
    setIsLoading(true);

    try {
      await resetBrokerPassword({ token, newPassword, confirmPassword });
      toast.success("Password reset successfully! Please sign in.");
      router.push("/");
    } catch (err) {
      setIsLoading(false);
      const errorMsg =
        err?.message || "Failed to reset password. Please request a new link.";
      toast.error(errorMsg);
    }
  };

  return (
    <AuthLayout>
      <div className="mb-7">
        <h2 className="text-2xl sm:text-3xl font-bold text-text-dark tracking-tight">
          Set a new password
        </h2>
        <p className="mt-1.5 text-sm text-text-primary">
          Create a strong password you haven&apos;t used before.
        </p>
      </div>

      <form className="space-y-5" onSubmit={handleSubmit} noValidate>
        <AuthInput
          label="New Password"
          id="new-password"
          name="newPassword"
          type="password"
          autoComplete="new-password"
          icon={Lock}
          value={newPassword}
          onChange={(e) => {
            setNewPassword(e.target.value);
            if (errors.newPassword) {
              setErrors((prev) => ({ ...prev, newPassword: "" }));
            }
          }}
          placeholder="••••••••••••"
          error={errors.newPassword}
        />

        <AuthInput
          label="Confirm Password"
          id="confirm-password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          icon={Lock}
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            if (errors.confirmPassword) {
              setErrors((prev) => ({ ...prev, confirmPassword: "" }));
            }
          }}
          placeholder="••••••••••••"
          error={errors.confirmPassword}
        />

        {/* Password Strength Checklist */}
        <ul className="space-y-2.5 pt-1">
          {rules.map((rule) => (
            <li
              key={rule.label}
              className="flex items-center gap-2.5 text-xs sm:text-sm"
            >
              {rule.met ? (
                <span className="w-4 h-4 rounded-full bg-[#22c55e] text-white flex items-center justify-center shrink-0">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </span>
              ) : (
                <span className="w-4 h-4 rounded-full bg-gray-100 border border-gray-200 shrink-0" />
              )}
              <span
                className={
                  rule.met
                    ? "text-text-dark font-medium"
                    : "text-text-primary"
                }
              >
                {rule.label}
              </span>
            </li>
          ))}
        </ul>

        <div className="pt-1">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 px-4 rounded-xl shadow-sm text-sm font-semibold text-white bg-gradient-to-r from-[#7c94f8] to-[#4f6bf5] hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all disabled:opacity-70 cursor-pointer"
          >
            {isLoading ? "Resetting..." : "Reset Password"}
          </button>
        </div>
      </form>
    </AuthLayout>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
