"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  Calculator,
  History,
  Cloud,
  Settings,
  Activity,
  Layers,
  Network,
} from "lucide-react";

const menuItems = [
  {
    name: "Dashboard",
    path: "/",
    icon: LayoutDashboard,
  },
  {
    name: "Cloud Estimator",
    path: "/estimate",
    icon: Calculator,
  },
  {
    name: "Saved Scenarios",
    path: "/scenarios",
    icon: History,
  },
  {
    name: "Autoscaling Simulator",
    path: "/autoscaling",
    icon: Activity,
  },
  {
    name: "Deployment Advisor",
    path: "/deployment",
    icon: Layers,
  },
  { name: "Architecture Blueprint",
     path: "/architecture",
      icon: Network,
     },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">
          <Cloud size={25} />
        </div>

        <div>
          <h2>CloudWise</h2>
          <p>Cloud Advisor</p>
        </div>
      </div>

      <div className="sidebar-menu">
        <p className="menu-heading">MAIN MENU</p>

        {menuItems.map((item) => {
          const Icon = item.icon;

          const isActive = pathname === item.path;

          return (
            <Link
              href={item.path}
              key={item.name}
              className={`sidebar-link ${isActive ? "active" : ""}`}
            >
              <Icon size={20} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </div>

      <div className="sidebar-bottom">
        <div className="sidebar-status">
          <Settings size={18} />
          <span>CloudWise Platform</span>
        </div>

        <p>Smart Cloud Decisions</p>
      </div>
    </aside>
  );
}
