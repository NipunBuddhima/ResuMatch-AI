import {
  Routes,
  Route,
} from "react-router-dom";

import MainLayout from "../layouts/MainLayout";
import DashboardLayout from "../layouts/DashboardLayout";

import HomePage from "../pages/HomePage";
import NotFoundPage from "../pages/NotFoundPage";

import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";
import ForgotPasswordPage from "../pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "../pages/auth/ResetPasswordPage";
import VerifyEmailPage from "../pages/auth/VerifyEmailPage";

import DashboardPage from "../pages/dashboard/DashboardPage";
import ProfilePage from "../pages/dashboard/ProfilePage";
import SettingsPage from "../pages/dashboard/SettingsPage";


import ProtectedRoute from "./ProtectedRoute";
import GuestRoute from "./GuestRoute";

import UploadResumePage from "../pages/resumes/UploadResumePage";

import ResumeDetailsPage from "../pages/resumes/ResumeDetailsPage";

import MyResumesPage from "../pages/resumes/MyResumesPage";

import AIAnalysisPage from "../pages/analysis/AIAnalysisPage";

import JobMatchingPage from "../pages/dashboard/JobMatchingPage";

import ResumeImprovementPage from "../pages/dashboard/ResumeImprovementPage";

import AnalysisHistoryPage from "../pages/dashboard/AnalysisHistoryPage";

import AdminRoute from "./AdminRoute";

import NotificationsPage from
  "../pages/dashboard/NotificationsPage";

import AdminDashboardPage from
  "../pages/dashboard/AdminDashboardPage";

const AppRoutes = () => {
  return (
    <Routes>

      {/* Public Routes */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
      </Route>

      {/* Guest Routes */}
      <Route element={<GuestRoute />}>

        <Route
          path="/login"
          element={<LoginPage />}
        />

        <Route
          path="/register"
          element={<RegisterPage />}
        />

        <Route
          path="/forgot-password"
          element={<ForgotPasswordPage />}
        />

      </Route>

      {/* Email Token Routes */}
      <Route
        path="/verify-email"
        element={<VerifyEmailPage />}
      />

      <Route
        path="/reset-password"
        element={<ResetPasswordPage />}
      />

      {/* Protected Dashboard Routes */}
      <Route element={<ProtectedRoute />}>

        <Route
          path="/dashboard"
          element={<DashboardLayout />}
        >
          <Route
            index
            element={<DashboardPage />}
          />

            <Route
              path="resumes"
              element={<MyResumesPage />}
            />

          <Route
              path="resumes/upload"
              element={<UploadResumePage />}
            />

            <Route
              path="resumes/:id"
              element={<ResumeDetailsPage />}
            />

          <Route
              path="analysis"
              element={<AIAnalysisPage />}
            />

          <Route
          path="job-matching"
          element={<JobMatchingPage />}
        />

        <Route
            path="resume-improvement"
            element={<ResumeImprovementPage />}
          />

          <Route
            path="history"
            element={<AnalysisHistoryPage />}
          />

          <Route
            path="profile"
            element={<ProfilePage />}
          />

          <Route
            path="settings"
            element={<SettingsPage />}
          />

          <Route
            path="*"
            element={<NotFoundPage />}
          />

          <Route
              path="admin"
              element={
                <AdminRoute>
                  <AdminDashboardPage />
                </AdminRoute>
              }
            />


            <Route
  path="notifications"
  element={<NotificationsPage />}
/>

        </Route>

      </Route>

      {/* Not Found */}
      <Route
        path="*"
        element={<NotFoundPage />}
      />

    </Routes>
  );
};

export default AppRoutes;