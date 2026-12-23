import {
  useState,
  useEffect,
  useRef,
} from "react";

import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  Menu,
  ChevronDown,
  User,
  Settings,
  LogOut,
  Loader2,
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";
import { getInitials } from "../../utils/format";
import { getErrorMessage } from "../../utils/getErrorMessage";

import NotificationBell from "../notifications/NotificationBell";

interface DashboardHeaderProps {
  onMenuClick: () => void;
}

const pageTitles: Record<string, string> = {
  "/dashboard": "Overview",
  "/dashboard/resumes": "My Resumes",
  "/dashboard/resumes/upload": "Upload Resume",
  "/dashboard/analysis": "AI Analysis",
  "/dashboard/job-matching": "Job Matching",
  "/dashboard/resume-improvement": "Resume Improvement",
  "/dashboard/history": "Analysis History",
  "/dashboard/profile": "My Profile",
  "/dashboard/settings": "Settings",
  "/dashboard/admin": "Admin Dashboard",
  "/dashboard/notifications": "Notifications",
};

const DashboardHeader = ({
  onMenuClick,
}: DashboardHeaderProps) => {
  const { user, logout } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const isResumeDetailsPage =
    /^\/dashboard\/resumes\/[^/]+$/.test(
      location.pathname
    ) &&
    location.pathname !==
      "/dashboard/resumes/upload";

  const pageTitle =
    pageTitles[location.pathname] ??
    (
      isResumeDetailsPage
        ? "Resume Details"
        : "Dashboard"
    );

  const dropdownRef =
    useRef<HTMLDivElement>(null);

  const [isOpen, setIsOpen] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  // Close profile dropdown
  useEffect(() => {
    const handleOutsideClick = (
      event: MouseEvent
    ) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(
          event.target as Node
        )
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (
      event: KeyboardEvent
    ) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleOutsideClick
    );

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );

      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, []);

  // Logout
  const handleLogout = async () => {
    setLoading(true);
    setError("");

    try {
      await logout();

      navigate("/login", {
        replace: true,
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">

      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">

        {/* Left section */}
        <div className="flex min-w-0 items-center gap-3">

          {/* Mobile menu */}
          <button
            type="button"
            aria-label="Open sidebar"
            onClick={onMenuClick}
            className="shrink-0 rounded-lg p-2 hover:bg-slate-100 lg:hidden"
          >
            <Menu size={24} />
          </button>

          {/* Page title */}
          <h1 className="truncate font-semibold text-slate-800">
            {pageTitle}
          </h1>

        </div>

        {/* Right section */}
        <div className="flex shrink-0 items-center gap-3 sm:gap-4">

          {/* Sprint 14 - Notification Bell */}
          <NotificationBell />

          {/* Profile dropdown container */}
          <div
            className="relative"
            ref={dropdownRef}
          >

            {/* Profile button */}
            <button
              type="button"
              aria-expanded={isOpen}
              aria-label="Open account options"
              onClick={() =>
                setIsOpen((current) => !current)
              }
              className="flex items-center gap-3 rounded-lg p-1 transition-colors hover:bg-slate-50"
            >

              {/* User avatar */}
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-100 font-bold text-primary-700">
                {getInitials(
                  user?.name ?? "User"
                )}
              </div>

              {/* User name */}
              <span className="hidden max-w-32 truncate text-sm font-medium sm:block">
                {user?.name}
              </span>

              {/* Dropdown arrow */}
              <ChevronDown
                size={16}
                className={`text-slate-500 transition-transform ${
                  isOpen ? "rotate-180" : ""
                }`}
              />

            </button>

            {/* Profile dropdown */}
            {isOpen && (
              <div className="absolute right-0 top-full z-50 mt-3 w-64 max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 bg-white p-2 shadow-xl">

                {/* User information */}
                <div className="border-b border-slate-200 px-3 py-3">

                  <p className="truncate font-semibold text-slate-900">
                    {user?.name}
                  </p>

                  <p className="truncate text-xs text-slate-500">
                    {user?.email}
                  </p>

                </div>

                {/* Account navigation */}
                <div className="space-y-1 py-2">

                  <Link
                    to="/dashboard/profile"
                    onClick={() =>
                      setIsOpen(false)
                    }
                    className="flex items-center gap-3 rounded-lg p-3 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <User size={17} />
                    My Profile
                  </Link>

                  <Link
                    to="/dashboard/settings"
                    onClick={() =>
                      setIsOpen(false)
                    }
                    className="flex items-center gap-3 rounded-lg p-3 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <Settings size={17} />
                    Settings
                  </Link>

                </div>

                {/* Logout section */}
                <div className="border-t border-slate-200 pt-2">

                  {error && (
                    <p
                      role="alert"
                      className="p-2 text-xs text-red-600"
                    >
                      {error}
                    </p>
                  )}

                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-lg p-3 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >

                    {loading ? (
                      <Loader2
                        size={17}
                        className="animate-spin"
                      />
                    ) : (
                      <LogOut size={17} />
                    )}

                    {loading
                      ? "Signing out..."
                      : "Sign out"}

                  </button>

                </div>

              </div>
            )}

          </div>

        </div>

      </div>

    </header>
  );
};

export default DashboardHeader;