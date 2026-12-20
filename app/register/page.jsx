"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Check,
  DollarSign,
  Landmark,
  Lock,
  Mail,
  Phone,
  User,
  Workflow,
} from "lucide-react";
import AuthLayout from "@/components/auth/AuthLayout";
import AuthInput from "@/components/auth/AuthInput";
import { registerBroker } from "@/lib/api/brokerAuth";
import { useToast } from "@/components/ui/ToastProvider";

const registerFeatures = [
  {
    icon: Workflow,
    text: "Get matched with customer scenarios",
  },
  {
    icon: Landmark,
    text: "Lender requirements in one place",
  },
  {
    icon: DollarSign,
    text: "One-time joining fee · AUD $400",
  },
];

const onboardingSteps = [
  { step: 1, label: "Create account" },
  { step: 2, label: "Complete profile" },
  { step: 3, label: "Upload documents" },
  { step: 4, label: "Pay fee" },
  { step: 5, label: "Admin review" },
];

export default function RegisterPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    agreed: true,
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: "" }));
    }
  };

  const passwordRules = [
    {
      label: "At least 8 characters",
      met: form.password.length >= 8,
    },
    {
      label: "One uppercase letter",
      met: /[A-Z]/.test(form.password),
    },
    {
      label: "One number",
      met: /[0-9]/.test(form.password),
    },
    {
      label: "One special character",
      met: /[^A-Za-z0-9]/.test(form.password),
    },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};

    if (!form.fullName.trim()) {
      nextErrors.fullName = "Please enter your full name.";
    }
    if (!form.email.trim()) {
      nextErrors.email = "Please enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!form.phone.trim()) {
      nextErrors.phone = "Please enter your phone number.";
    }
    if (!form.password) {
      nextErrors.password = "Please create a password.";
    } else if (!passwordRules.every((r) => r.met)) {
      nextErrors.password = "Please meet all password requirements.";
    }
    if (!form.confirmPassword) {
      nextErrors.confirmPassword = "Please re-enter your password.";
    } else if (form.password !== form.confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }
    if (!form.agreed) {
      nextErrors.agreed =
        "You must agree to the Terms of Service and Privacy Policy.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsLoading(true);

    try {
      await registerBroker({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
        countryCode: "+61",
        countryId: 14,
        phone: form.phone.trim(),
        termsAccepted: form.agreed,
      });
      toast.success("Account created! Please check your email to confirm.");
      router.push("/");
    } catch (err) {
      setIsLoading(false);
      const errorMsg =
        err?.message || "Registration failed. Please check your details.";
      toast.error(errorMsg);
      if (err?.status === 409) {
        setErrors({ email: errorMsg });
      }
    }
  };

  const howJoiningWorksCard = (
    <div className="bg-white/10 border border-white/15 rounded-2xl p-5 backdrop-blur-xs">
      <p className="text-xs text-white/85 font-medium mb-4">
        How joining works
      </p>
      <div className="grid grid-cols-5 gap-2">
        {onboardingSteps.map((item) => (
          <div key={item.step} className="flex flex-col items-start">
            <span className="w-6 h-6 rounded-full bg-white text-[#4f6bf5] text-xs font-bold flex items-center justify-center mb-2">
              {item.step}
            </span>
            <span className="text-[11px] text-white/90 leading-tight">
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <AuthLayout
      badge="For Mortgage Brokers"
      headline="Join Australia’s connected broker network."
      subtitle="Receive customer scenarios, send proposals and manage lenders, documents and commission in one place."
      features={registerFeatures}
      bottomCard={howJoiningWorksCard}
    >
      <div className="mb-6">
        <h2 className="text-2xl sm:text-3xl font-bold text-text-dark tracking-tight">
          Create your broker account
        </h2>
        <p className="mt-1.5 text-sm text-text-primary leading-relaxed">
          Step 1 of onboarding. You&apos;ll complete your profile, documents and
          joining fee next.
        </p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit} noValidate>
        <AuthInput
          label="Full Name"
          id="full-name"
          name="fullName"
          type="text"
          autoComplete="name"
          icon={User}
          value={form.fullName}
          onChange={(e) => updateField("fullName", e.target.value)}
          placeholder="Noor Washe"
          error={errors.fullName}
        />

        <AuthInput
          label="Email Address"
          id="register-email"
          name="email"
          type="email"
          autoComplete="email"
          icon={Mail}
          value={form.email}
          onChange={(e) => updateField("email", e.target.value)}
          placeholder="noor.washe@brokerco.com.au"
          error={errors.email}
        />

        <AuthInput
          label="Phone Number"
          id="phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          icon={Phone}
          value={form.phone}
          onChange={(e) => updateField("phone", e.target.value)}
          placeholder="+61 412 345 678"
          error={errors.phone}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <AuthInput
            label="Password"
            id="register-password"
            name="password"
            type="password"
            autoComplete="new-password"
            icon={Lock}
            value={form.password}
            onChange={(e) => updateField("password", e.target.value)}
            placeholder="Create a password"
            error={errors.password}
          />

          <AuthInput
            label="Confirm Password"
            id="register-confirm-password"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            icon={Lock}
            value={form.confirmPassword}
            onChange={(e) => updateField("confirmPassword", e.target.value)}
            placeholder="Re-enter password"
            error={errors.confirmPassword}
          />
        </div>

        {/* Password Strength Checklist */}
        <ul className="space-y-2 pt-0.5">
          {passwordRules.map((rule) => (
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

        {/* Terms Checkbox */}
        <div>
          <label className="flex items-start gap-2.5 cursor-pointer select-none pt-1">
            <input
              type="checkbox"
              checked={form.agreed}
              onChange={(e) => updateField("agreed", e.target.checked)}
              className="w-4 h-4 mt-0.5 rounded text-primary accent-[#4f6bf5] focus:ring-primary border-gray-300 cursor-pointer shrink-0"
            />
            <span className="text-xs text-text-primary leading-relaxed">
              I agree to Zannat&apos;s{" "}
              <Link href="#" className="text-primary hover:underline font-medium">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="#" className="text-primary hover:underline font-medium">
                Privacy Policy
              </Link>
              , and consent to Zannat verifying my credentials.
            </span>
          </label>
          {errors.agreed && (
            <p className="mt-1.5 text-xs text-[#dc2626] font-medium flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errors.agreed}</span>
            </p>
          )}
        </div>

        <div className="pt-1">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 px-4 rounded-xl shadow-sm text-sm font-semibold text-white bg-gradient-to-r from-[#7c94f8] to-[#4f6bf5] hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all disabled:opacity-70 cursor-pointer"
          >
            {isLoading ? "Creating Account..." : "Create Account"}
          </button>
        </div>
      </form>

      <div className="mt-6 text-center text-sm text-text-primary">
        Already have an account?{" "}
        <Link href="/" className="font-semibold text-primary hover:underline">
          Sign in
        </Link>
      </div>
    </AuthLayout>
  );
}
