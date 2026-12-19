"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail } from "lucide-react";
import AuthLayout from "@/components/auth/AuthLayout";
import AuthInput from "@/components/auth/AuthInput";
import { loginBroker } from "@/lib/api/brokerAuth";
import { setAuthSession } from "@/lib/api/client";
import { useToast } from "@/components/ui/ToastProvider";

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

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

    // Static customer demo fallback until customer auth is wired
    if (trimmedEmail === "user@zannatptyltd.com" && password === "password") {
      setAuthSession({ role: "customer", email: trimmedEmail });
      router.push("/dashboard?role=customer");
      return;
    }

    try {
      const res = await loginBroker({ email: trimmedEmail, password });
      const broker = res?.data?.broker;

      if (broker?.status === "suspended") {
        router.push("/suspended");
        return;
      }

      if (broker?.status === "active") {
        router.push("/dashboard");
      } else {
        router.push("/onboarding");
      }
    } catch (err) {
      setIsLoading(false);
      if (err?.status === 403 && err?.message?.toLowerCase().includes("suspend")) {
        router.push("/suspended");
        return;
      }
      const errorMsg =
        err?.message || "Incorrect email or password. Please try again.";
      toast.error(errorMsg);
      if (err?.status === 401) {
        setFieldErrors({
          password: "Check your password and try again.",
        });
      }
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
