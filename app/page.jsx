"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Lock, Mail } from "lucide-react";
import AuthLayout from "@/components/auth/AuthLayout";
import AuthInput from "@/components/auth/AuthInput";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError("");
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

    // Static login checks
    if (trimmedEmail === "admin@zannatptyltd.com" && password === "password") {
      try {
        localStorage.setItem("user_role", "admin");
        localStorage.setItem("user_email", trimmedEmail);
      } catch {
        // ignore
      }
      router.push("/dashboard");
    } else if (
      trimmedEmail === "user@zannatptyltd.com" &&
      password === "password"
    ) {
      try {
        localStorage.setItem("user_role", "customer");
        localStorage.setItem("user_email", trimmedEmail);
      } catch {
        // ignore
      }
      router.push("/dashboard?role=customer");
    } else {
      setIsLoading(false);
      setFormError("Incorrect email or password. Please try again.");
      setFieldErrors({
        password:
          "Check your password — 2 attempts left before your account is locked.",
      });
    }
  };

  return (
    <AuthLayout>
      <div className="mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-text-dark tracking-tight">
          Welcome back
        </h2>
        <p className="mt-1.5 text-sm text-text-primary">
          Sign in to your Zannat broker portal to manage your scenarios.
        </p>
      </div>

      {formError && (
        <div className="mb-5 p-3.5 rounded-xl bg-[#fef2f2] border border-[#fecaca] text-[#dc2626] text-xs sm:text-sm font-medium flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      <form className="space-y-5" onSubmit={handleSubmit} noValidate>
        <AuthInput
          label="Email Address"
          id="email"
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
          placeholder="noor.washe@brokerco.com.au"
          error={fieldErrors.email}
        />

        <AuthInput
          label="Password"
          id="password"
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

        {/* Remember & Forgot */}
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

        {/* Submit Button */}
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

      {/* Join as a Broker */}
      <div className="mt-7 pt-6 border-t border-gray-100 text-center text-sm text-text-primary">
        New to Zannat?{" "}
        <Link
          href="/register"
          className="font-semibold text-primary hover:underline"
        >
          Join as a Broker
        </Link>
      </div>
    </AuthLayout>
  );
}
