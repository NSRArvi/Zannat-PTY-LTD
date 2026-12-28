"use client";

import { useSyncExternalStore } from "react";
import BrokerScenarioDetailPage from "../../../../components/dashboard/pages/admin/scenarios/BrokerScenarioDetailPage";
import SuperAdminScenarioDetailPage from "../../../../components/dashboard/pages/admin/scenarios/SuperAdminScenarioDetailPage";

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

export default function ScenarioDetailRoutePage() {
  const role = useSyncExternalStore(subscribe, getStoredRole, () => "admin");
  if (role === "super_admin") {
    return <SuperAdminScenarioDetailPage />;
  }
  return <BrokerScenarioDetailPage />;
}
