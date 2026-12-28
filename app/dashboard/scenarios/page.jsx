"use client";

import { useSyncExternalStore } from "react";
import ScenariosPage from "../../../components/dashboard/pages/admin/scenarios/ScenariosPage";
import SuperAdminScenariosPage from "../../../components/dashboard/pages/admin/scenarios/SuperAdminScenariosPage";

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

export default function ScenariosRoutePage() {
  const role = useSyncExternalStore(subscribe, getStoredRole, () => "admin");
  if (role === "super_admin") {
    return <SuperAdminScenariosPage />;
  }
  return <ScenariosPage />;
}
