import { Navigate } from "react-router";

import { useAuthStore } from "@/common/stores/auth.store";
import { pathnames } from "@/common/constants/pathnames";

const AuthRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuth = useAuthStore((store) => store.isAuth);

  if (!isAuth) return children;

  return <Navigate to={pathnames.dashboard} replace />;
};

export default AuthRoute;
