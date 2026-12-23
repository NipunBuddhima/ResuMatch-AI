import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";

interface AdminRouteProps {
  children: ReactNode;
}

const AdminRoute = ({
  children,
}: AdminRouteProps) => {
  const { user } = useAuth();

  if (
    user?.role !== "admin" ||
    !user.isEmailVerified
  ) {
    return (
      <Navigate
        to="/dashboard"
        replace
      />
    );
  }

  return <>{children}</>;
};

export default AdminRoute;