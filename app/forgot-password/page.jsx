"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";
import AuthLayout from "@/components/auth/AuthLayout";
import AuthInput from "@/components/auth/AuthInput";
import { forgotBrokerPassword } from "@/lib/api/brokerAuth";
import { useToast } from "@/components/ui/ToastProvider";

export default function ForgotPasswordPage() {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isSent, setIsSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(45);

  useEffect(() => {
    if (!isSent || countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isSent, countdown]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      setError("Please enter your email address.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError("Please enter a valid email address.");
      return;
    }
    setError("");
    setIsLoading(true);
    try {
      await forgotBrokerPassword(trimmed);
      toast.success("Password reset link sent to your email.");
      setCountdown(45);
      setIsSent(true);
    } catch (err) {
      const errorMsg =
        err?.message || "Failed to send reset link. Please try again.";
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      await forgotBrokerPassword(email.trim());
      setCountdown(45);
    } catch {
      // ignore
    }
  };

  const formattedCountdown = `00:${String(countdown).padStart(2, "0")}`;

  return (
    <AuthLayout>
      {!isSent ? (
        <>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Sign In</span>
          </Link>

          <div className="mb-7">
            <h2 className="text-2xl sm:text-3xl font-bold text-text-dark tracking-tight">
              Forgot your password?
            </h2>
            <p className="mt-1.5 text-sm text-text-primary leading-relaxed">
              Enter the email linked to your broker account and we&apos;ll send
              you a reset link.
            </p>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit} noValidate>
            <AuthInput
              label="Email Address"
              id="forgot-email"
              name="email"
              type="email"
              autoComplete="email"
              icon={Mail}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError("");
              }}
              placeholder="noor.washe@brokerco.com.au"
              error={error}
            />

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 px-4 rounded-xl shadow-sm text-sm font-semibold text-white bg-gradient-to-r from-[#7c94f8] to-[#4f6bf5] hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all disabled:opacity-70 cursor-pointer"
            >
              {isLoading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-text-primary">
            Remembered it?{" "}
            <Link href="/" className="font-semibold text-primary hover:underline">
              Sign in
            </Link>
          </div>
        </>
      ) : (
        <div className="space-y-6">
          <div className="w-12 h-12 rounded-full bg-[#eef2ff] flex items-center justify-center text-primary">
            <Mail className="w-5 h-5" />
          </div>

          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-text-dark tracking-tight">
              Check your email
            </h2>
            <p className="mt-2 text-sm text-text-primary leading-relaxed">
              We&apos;ve sent a password reset link to{" "}
              <span className="font-medium text-text-dark">{email}</span>. The
              link expires in 30 minutes.
            </p>
          </div>

          <Link
            href="/"
            className="w-full py-3 px-4 rounded-xl border border-[#c7d2fe] bg-white hover:bg-[#f8faff] text-primary font-semibold text-sm transition-colors flex items-center justify-center"
          >
            Back to Sign In
          </Link>

          <p className="text-center text-xs sm:text-sm text-text-primary">
            Didn&apos;t get the email?{" "}
            {countdown > 0 ? (
              <span className="text-primary font-medium">
                Resend in {formattedCountdown}
              </span>
            ) : (
              <button
                type="button"
                onClick={handleResend}
                className="text-primary font-semibold hover:underline cursor-pointer"
              >
                Resend now
              </button>
            )}
          </p>
        </div>
      )}
    </AuthLayout>
  );
}
