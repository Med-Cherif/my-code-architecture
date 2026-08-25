import { Navigate } from "react-router";

import { pathnames } from "@/common/constants/pathnames";

import OwnerGuard from "./OwnerGuard";

const OwnerRoute = ({ children }: { children: React.ReactNode }) => {
  return (
    <OwnerGuard fallback={<Navigate to={pathnames.dashboard} replace />}>
      {children}
    </OwnerGuard>
  );
};

export default OwnerRoute;
