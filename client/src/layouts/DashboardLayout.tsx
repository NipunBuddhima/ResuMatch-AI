import { useState } from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "../components/dashboard/Sidebar";
import DashboardHeader from "../components/dashboard/DashboardHeader";

const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] =
    useState(false);

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="min-w-0 lg:ml-64">
        <DashboardHeader
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="mx-auto max-w-screen-2xl p-4 sm:p-6 lg:p-8">
          {/* Public Demo Banner */}
          {import.meta.env.VITE_PUBLIC_DEMO_MODE === "true" && (
            <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              <p className="font-semibold">
                Public Portfolio Demo
              </p>

              <p className="mt-1">
                Use fictional sample data only. AI responses
                are recorded demonstrations.
              </p>

              <a
                href="/demo-guide.html"
                className="mt-2 inline-block font-medium underline"
              >
                View demo guide
              </a>
            </div>
          )}

          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;