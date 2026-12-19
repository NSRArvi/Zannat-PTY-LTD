"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useSyncExternalStore } from "react";
import DashboardPage from "../../components/dashboard/pages/admin/dashboard/DashboardPage";
import SuperAdminDashboardPage from "../../components/dashboard/pages/admin/dashboard/SuperAdminDashboardPage";
import CustomerDashboardPage from "../../components/dashboard/pages/customer/CustomerDashboardPage";

function getStoredRole() {
  if (typeof window === "undefined") return "admin";
  try {
    return localStorage.getItem("user_role") || "admin";
  } catch {
    return "admin";
  }
}

function subscribe() {
  return () => {};
}

function DashboardContent() {
  const searchParams = useSearchParams();
  const paramRole = searchParams.get("role");
  const storedRole = useSyncExternalStore(subscribe, getStoredRole, () => "admin");

  const effectiveRole = paramRole || storedRole;

  if (effectiveRole === "customer") {
    return <CustomerDashboardPage />;
  }

  if (effectiveRole === "super_admin") {
    return <SuperAdminDashboardPage />;
  }

  return <DashboardPage />;
}

export default function DashboardIndex() {
  return (
    <Suspense fallback={<div className="p-6">Loading dashboard...</div>}>
      <DashboardContent />
    </Suspense>
  );
}
