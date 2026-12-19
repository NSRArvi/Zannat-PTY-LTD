import {
  LayoutDashboard,
  Workflow,
  FileUser,
  Landmark,
  FileText,
  ShieldCheck,
  BadgePercent,
  User,
  Settings,
  PlusCircle,
  Headphones,
  UserCheck,
  CreditCard,
  Users,
  Folder,
  Box,
  Globe,
  Percent,
  Inbox,
  BarChart2,
  ScrollText,
} from "lucide-react";

export const MenuItems = [
  {
    title: "Dashboard",
    link: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Scenarios",
    link: "/dashboard/scenarios",
    icon: Workflow,
  },
  {
    title: "Applications",
    link: "/dashboard/applications",
    icon: FileUser,
  },
  {
    title: "Lenders",
    link: "/dashboard/lenders",
    icon: Landmark,
  },
  {
    title: "Documents",
    link: "/dashboard/documents",
    icon: FileText,
  },
  {
    title: "Compliance",
    link: "/dashboard/compliance",
    icon: ShieldCheck,
  },
  {
    title: "Commissions",
    link: "/dashboard/commissions",
    icon: BadgePercent,
  },
];

export const BottomMenuItems = [
  {
    title: "Profile",
    link: "/dashboard/profile",
    icon: User,
  },
  {
    title: "Settings",
    link: "/dashboard/settings",
    icon: Settings,
  },
];

export const CustomerMenuItems = [
  {
    title: "Dashboard",
    link: "/dashboard?role=customer",
    icon: LayoutDashboard,
  },
  {
    title: "New Application",
    link: "/dashboard/create-scenarios",
    icon: PlusCircle,
  },
  {
    title: "Applications",
    link: "/dashboard/applications?role=customer",
    icon: FileText,
  },
];

export const CustomerBottomMenuItems = [
  {
    title: "Account Settings",
    link: "/dashboard/settings?role=customer",
    icon: Settings,
  },
  {
    title: "Contact Us",
    link: "/dashboard/contact?role=customer",
    icon: Headphones,
  },
];

export const SuperAdminMenuGroups = [
  {
    section: "OVERVIEW",
    items: [
      {
        title: "Dashboard",
        link: "/dashboard",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    section: "BROKERS",
    items: [
      {
        title: "Broker Reviews",
        link: "/dashboard/broker-reviews",
        icon: UserCheck,
        badge: 4,
      },
      {
        title: "Payments",
        link: "/dashboard/payments",
        icon: CreditCard,
        badge: 2,
      },
      {
        title: "Brokers",
        link: "/dashboard/brokers",
        icon: Users,
      },
    ],
  },
  {
    section: "CUSTOMERS & LOANS",
    items: [
      {
        title: "Customers",
        link: "/dashboard/customers",
        icon: User,
      },
      {
        title: "Applications",
        link: "/dashboard/applications",
        icon: FileText,
      },
      {
        title: "Scenarios",
        link: "/dashboard/scenarios",
        icon: Folder,
      },
    ],
  },
  {
    section: "CONFIGURATION",
    items: [
      {
        title: "Lenders",
        link: "/dashboard/lenders",
        icon: Landmark,
      },
      {
        title: "Loan Products",
        link: "/dashboard/loan-products",
        icon: Box,
      },
      {
        title: "Website Content",
        link: "/dashboard/website-content",
        icon: Globe,
      },
    ],
  },
  {
    section: "FINANCE & COMPLIANCE",
    items: [
      {
        title: "Commissions",
        link: "/dashboard/commissions",
        icon: Percent,
      },
      {
        title: "Compliance",
        link: "/dashboard/compliance",
        icon: ShieldCheck,
      },
    ],
  },
  {
    section: "OPERATIONS",
    items: [
      {
        title: "Support Inbox",
        link: "/dashboard/support-inbox",
        icon: Inbox,
        badge: 3,
      },
      {
        title: "Reports",
        link: "/dashboard/reports",
        icon: BarChart2,
      },
      {
        title: "Audit Log",
        link: "/dashboard/audit-log",
        icon: ScrollText,
      },
    ],
  },
];
