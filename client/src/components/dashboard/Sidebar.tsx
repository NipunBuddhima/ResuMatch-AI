import { NavLink, Link } from "react-router-dom";

import {
  FileText,
  LayoutDashboard,
  Files,
  Sparkles,
  Target,
  History,
  User,
  Settings,
  X,
  ShieldCheck,
  Bell,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";
import { getInitials } from "../../utils/format";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const workspaceLinks = [
  {
    label: "Overview",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "My Resumes",
    path: "/dashboard/resumes",
    icon: Files,
  },
  {
    label: "AI Analysis",
    path: "/dashboard/analysis",
    icon: Sparkles,
  },
  {
    label: "Job Matching",
    path: "/dashboard/job-matching",
    icon: Target,
  },
  {
    label: "Resume Improvement",
    path: "/dashboard/resume-improvement",
    icon: Sparkles,
  },
  {
    label: "Analysis History",
    path: "/dashboard/history",
    icon: History,
  },

  
];

const accountLinks = [
  {
    label: "My Profile",
    path: "/dashboard/profile",
    icon: User,
  },
  {
    label: "Settings",
    path: "/dashboard/settings",
    icon: Settings,
  },
  {
  label: "Notifications",
  path: "/dashboard/notifications",
  icon: Bell,
},
];

// Sprint 13 - Admin navigation
const adminLinks = [
  {
    label: "Admin Dashboard",
    path: "/dashboard/admin",
    icon: ShieldCheck,
  },
];

const Sidebar = ({
  isOpen,
  onClose,
}: SidebarProps) => {

  // Hooks must be called inside the component
  const { user } = useAuth();

  const renderLinks = (
    links: typeof workspaceLinks
  ) =>
    links.map((link) => {
      const Icon = link.icon;

      return (
        <NavLink
          key={link.path}
          to={link.path}
          end={link.path === "/dashboard"}
          onClick={onClose}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors ${
              isActive
                ? "bg-primary-600 text-white"
                : "text-slate-300 hover:bg-slate-800"
            }`
          }
        >
          <Icon size={19} />
          {link.label}
        </NavLink>
      );
    });

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-slate-900 text-white transition-transform lg:translate-x-0 lg:visible ${
          isOpen
            ? "visible translate-x-0"
            : "invisible -translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex h-20 shrink-0 items-center justify-between px-5">
          <Link
            to="/dashboard"
            onClick={onClose}
            className="flex items-center gap-2"
          >
            <div className="rounded-lg bg-primary-600 p-2">
              <FileText size={22} />
            </div>

            <span className="text-lg font-bold">
              ResuMatch
              <span className="text-primary-100">
                {" "}AI
              </span>
            </span>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="lg:hidden"
          >
            <X size={22} />
          </button>
        </div>

        {/* Navigation */}
        <nav
          aria-label="Dashboard navigation"
          className="flex-1 overflow-y-auto px-4 py-5"
        >
          {/* Workspace */}
          <p className="mb-3 px-3 text-xs font-semibold tracking-wider text-slate-400">
            WORKSPACE
          </p>

          <div className="space-y-1">
            {renderLinks(workspaceLinks)}
          </div>

          {/* Account */}
          <p className="mb-3 mt-10 px-3 text-xs font-semibold tracking-wider text-slate-400">
            ACCOUNT
          </p>

          <div className="space-y-1">
            {renderLinks(accountLinks)}
          </div>

          {/* Sprint 13 - Administration */}
          {user?.role === "admin" && (
            <>
              <p className="mb-3 mt-10 px-3 text-xs font-semibold tracking-wider text-slate-400">
                ADMINISTRATION
              </p>

              <div className="space-y-1">
                {renderLinks(adminLinks)}
              </div>
            </>
          )}
        </nav>

        {/* User profile */}
        <div className="flex items-center gap-3 border-t border-slate-800 p-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-900 font-semibold text-primary-100">
            {getInitials(user?.name ?? "User")}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">
              {user?.name}
            </p>

            <p className="text-xs text-slate-400">
              {user?.role === "admin"
                ? "Administrator"
                : "Personal workspace"}
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;