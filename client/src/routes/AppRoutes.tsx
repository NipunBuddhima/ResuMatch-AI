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
import ComingSoonPage from "../pages/dashboard/ComingSoonPage";

import ProtectedRoute from "./ProtectedRoute";
import GuestRoute from "./GuestRoute";

import UploadResumePage from "../pages/resumes/UploadResumePage";

import ResumeDetailsPage from "../pages/resumes/ResumeDetailsPage";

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
            element={
              <ComingSoonPage
                title="My Resumes"
                description="Manage your uploaded resume documents."
                sprint={6}
              />
            }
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
            element={
              <ComingSoonPage
                title="AI Analysis"
                description="Get intelligent feedback on your resume."
                sprint={7}
              />
            }
          />

          <Route
            path="job-matching"
            element={
              <ComingSoonPage
                title="Job Matching"
                description="Compare your resume with job requirements."
                sprint={9}
              />
            }
          />

          <Route
            path="history"
            element={
              <ComingSoonPage
                title="Analysis History"
                description="View your previous resume analyses."
                sprint={11}
              />
            }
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