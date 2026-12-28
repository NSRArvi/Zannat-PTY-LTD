"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LogOut, Settings } from "lucide-react";
import {
  MenuItems,
  BottomMenuItems,
  CustomerMenuItems,
  CustomerBottomMenuItems,
  SuperAdminMenuGroups,
} from "./MenuItems";
import { clearAuthSession, getAuthRole, hasPermission } from "@/lib/api/client";

function subscribe() {
  return () => {};
}

export default function Sidebar({ role: propRole }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const storedRole = useSyncExternalStore(
    subscribe,
    () => getAuthRole() || "broker",
    () => "broker"
  );

  const queryRole = searchParams?.get("role");
  const effectiveRole = propRole || queryRole || storedRole;

  const isSuperAdmin = effectiveRole === "super_admin";
  const isCustomer = effectiveRole === "customer";

  const handleLogout = () => {
    clearAuthSession();
    router.push(isSuperAdmin ? "/admin" : "/");
  };

  if (isSuperAdmin) {
    return (
      <aside className="w-full h-full bg-white flex flex-col font-sans">
        <div className="px-5 pt-4 pb-2">
          <h1 className="text-text-primary font-medium text-sm">
            Super Admin Portal
          </h1>
        </div>

        <nav className="flex-1 px-4 py-2 space-y-5 overflow-y-auto">
          {SuperAdminMenuGroups.map((group) => {
            const visibleItems = group.items.filter(
              (item) => !item.permission || hasPermission(item.permission)
            );
            if (visibleItems.length === 0) return null;

            return (
              <div key={group.section} className="space-y-1">
                <p className="px-3 text-[11px] font-semibold tracking-wider text-gray-400 uppercase mb-1.5">
                  {group.section}
                </p>

                {visibleItems.map((item) => {
                  const isActive =
                    item.link === "/dashboard"
                      ? pathname === "/dashboard"
                      : pathname?.startsWith(item.link);
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.link}
                      href={item.link}
                      className={`flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-150 font-semibold text-[15px] ${
                        isActive
                          ? "bg-secondary-light text-primary"
                          : "text-text-dark hover:bg-slate-50"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon
                          className={`w-[18px] h-[18px] ${
                            isActive ? "text-primary" : "text-text-dark"
                          }`}
                        />
                        <span>{item.title}</span>
                      </span>

                      {/* {item.badge !== undefined && item.badge > 0 && (
                        <span className="min-w-[24px] h-5 px-1.5 rounded-full bg-[#ef4444] text-white text-[11px] font-bold flex items-center justify-center">
                          {item.badge}
                        </span>
                      )} */}
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </nav>

        <div className="px-4 pb-6 pt-3 mt-auto border-t border-gray-100 space-y-1">
          <Link
            href="/dashboard/settings"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 font-semibold text-[15px] ${
              pathname === "/dashboard/settings"
                ? "bg-secondary-light text-primary"
                : "text-text-dark hover:bg-slate-50"
            }`}
          >
            <Settings className="w-[18px] h-[18px]" />
            <span>Settings</span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 font-semibold text-[15px] text-[#dc2626] hover:bg-red-50 cursor-pointer"
          >
            <LogOut className="w-[18px] h-[18px]" />
            <span>Log Out</span>
          </button>
        </div>
      </aside>
    );
  }

  const mainItems = isCustomer ? CustomerMenuItems : MenuItems;
  const bottomItems = isCustomer ? CustomerBottomMenuItems : BottomMenuItems;
  const portalTitle = isCustomer ? "Customer's Portal" : "Broker's Portal";

  return (
    <aside className="w-full h-full bg-white flex flex-col font-sans">
      <div className="p-4">
        <h1 className="text-text-primary font-medium text-sm">{portalTitle}</h1>
      </div>
      <nav className="flex-1 px-4 py-4 space-y-2 overflow-y-auto">
        {mainItems.map((item, index) => {
          const itemBase = item.link.split("?")[0];
          const keyword = itemBase.split("/").pop();
          const isActive =
            itemBase === "/dashboard"
              ? pathname === "/dashboard"
              : pathname?.includes(keyword);
          const Icon = item.icon;

          return (
            <Link
              key={index}
              href={item.link}
              className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 font-semibold text-base ${
                isActive
                  ? "bg-secondary-light text-primary"
                  : "text-text-dark hover:bg-slate-50"
              }`}
            >
              <Icon
                className={`w-5 h-5 ${
                  isActive ? "text-primary" : "text-text-dark"
                }`}
              />
              {item.title}
            </Link>
          );
        })}
      </nav>

      <div className="px-4 pb-8 mt-auto">
        <div className="h-px bg-gray-200 mb-6 mx-4"></div>
        <div className="space-y-2">
          {bottomItems.map((item, index) => {
            const itemBase = item.link.split("?")[0];
            const isActive = pathname === itemBase;
            const Icon = item.icon;

            return (
              <Link
                key={index}
                href={item.link}
                className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 font-semibold text-[15px] ${
                  isActive
                    ? "bg-secondary-light text-primary"
                    : "text-text-dark hover:bg-slate-50"
                }`}
              >
                <Icon
                  className={`w-5 h-5 ${
                    isActive ? "text-primary" : "text-text-dark"
                  }`}
                />
                {item.title}
              </Link>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
