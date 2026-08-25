import { useGetProfileQuery } from "@/profile/apis/queries";
import { UserRole } from "@/users/interfaces/user.d";

interface OwnerGuardProps {
  children: React.ReactNode;
  loadingFallback?: React.ReactNode;
  fallback?: React.ReactNode;
}

const OwnerGuard = ({
  children,
  fallback = null,
  loadingFallback = null,
}: OwnerGuardProps) => {
  const { data: profile } = useGetProfileQuery();

  if (!profile) return loadingFallback;

  if (profile.role !== UserRole.OWNER) return fallback;

  return children;
};

export default OwnerGuard;
