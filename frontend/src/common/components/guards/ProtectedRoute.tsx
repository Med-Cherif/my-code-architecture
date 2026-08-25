import { Navigate } from "react-router";

import { useAuthStore } from "@/common/stores/auth.store";
import { pathnames } from "@/common/constants/pathnames";

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuth = useAuthStore((store) => store.isAuth);

  if (isAuth) return children;

  return <Navigate to={pathnames.login} replace />;
};

export default ProtectedRoute;
