import { lazy, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { createBrowserRouter, Navigate, RouterProvider } from "react-router";

import { Toaster } from "@/common/components/ui/Toaster";
import LanguageDialog from "@/common/components/LanguageDialog";
import RouteErrorBoundary from "@/common/components/RouteErrorBoundary";
import AuthRoute from "@/common/components/guards/AuthRoute";
import PermissionRoute from "@/common/components/guards/PermissionRoute";
import ProtectedRoute from "@/common/components/guards/ProtectedRoute";
import { pathnames } from "@/common/constants/pathnames";
import { useDir } from "@/common/hooks/use-dir.hooks";
import { Permission } from "@/permissions/interfaces/permission.d";
import AuthLayout from "@/layouts/auth-layout/AuthLayout";
import MainLayout from "@/layouts/main-layout/MainLayout";

const Home = lazy(() => import("@/dashboard/pages/Home"));
const Profile = lazy(() => import("@/profile/pages/Profile"));

const Users = lazy(() => import("@/users/pages/Users"));
const CreateUser = lazy(() => import("@/users/pages/CreateUser"));
const UpdateUser = lazy(() => import("@/users/pages/UpdateUser"));
const UserDetails = lazy(() => import("@/users/pages/UserDetails"));

const Orders = lazy(() => import("@/orders/pages/Orders"));
const OrderDetails = lazy(() => import("@/orders/pages/OrderDetails"));

const Payments = lazy(() => import("@/payments/pages/Payments"));
const PaymentDetails = lazy(() => import("@/payments/pages/PaymentDetails"));

const Login = lazy(() => import("@/auth/pages/Login"));
const ForgotPassword = lazy(() => import("@/auth/pages/ForgotPassword"));
const ResetPassword = lazy(() => import("@/auth/pages/ResetPassword"));

const router = createBrowserRouter([
  {
    element: <MainLayout />,
    errorElement: <RouteErrorBoundary />,
    children: [
      {
        path: pathnames.dashboard,
        element: (
          <ProtectedRoute>
            <Home />
          </ProtectedRoute>
        ),
      },
      {
        path: pathnames.profile,
        element: (
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        ),
      },
      {
        path: pathnames.users,
        element: (
          <ProtectedRoute>
            <PermissionRoute permissions={[Permission.USERS_VIEW]}>
              <Users />
            </PermissionRoute>
          </ProtectedRoute>
        ),
      },
      {
        path: pathnames.createUser,
        element: (
          <ProtectedRoute>
            <PermissionRoute permissions={[Permission.USERS_EDIT]}>
              <CreateUser />
            </PermissionRoute>
          </ProtectedRoute>
        ),
      },
      {
        path: "/users/:id",
        element: (
          <ProtectedRoute>
            <PermissionRoute permissions={[Permission.USERS_VIEW]}>
              <UserDetails />
            </PermissionRoute>
          </ProtectedRoute>
        ),
      },
      {
        path: "/users/:id/update",
        element: (
          <ProtectedRoute>
            <PermissionRoute permissions={[Permission.USERS_EDIT]}>
              <UpdateUser />
            </PermissionRoute>
          </ProtectedRoute>
        ),
      },
      {
        path: pathnames.orders,
        element: (
          <ProtectedRoute>
            <PermissionRoute permissions={[Permission.ORDERS_VIEW]}>
              <Orders />
            </PermissionRoute>
          </ProtectedRoute>
        ),
      },
      {
        path: "/orders/:id",
        element: (
          <ProtectedRoute>
            <PermissionRoute permissions={[Permission.ORDERS_VIEW]}>
              <OrderDetails />
            </PermissionRoute>
          </ProtectedRoute>
        ),
      },
      {
        path: pathnames.payments,
        element: (
          <ProtectedRoute>
            <PermissionRoute permissions={[Permission.PAYMENTS_VIEW]}>
              <Payments />
            </PermissionRoute>
          </ProtectedRoute>
        ),
      },
      {
        path: "/payments/:id",
        element: (
          <ProtectedRoute>
            <PermissionRoute permissions={[Permission.PAYMENTS_VIEW]}>
              <PaymentDetails />
            </PermissionRoute>
          </ProtectedRoute>
        ),
      },
      { path: "*", element: <Navigate to={pathnames.dashboard} replace /> },
    ],
  },
  {
    element: <AuthLayout />,
    errorElement: <RouteErrorBoundary />,
    children: [
      {
        path: pathnames.login,
        element: (
          <AuthRoute>
            <Login />
          </AuthRoute>
        ),
      },
      {
        path: pathnames.forgotPassword,
        element: (
          <AuthRoute>
            <ForgotPassword />
          </AuthRoute>
        ),
      },
      {
        path: pathnames.resetPassword,
        element: (
          <AuthRoute>
            <ResetPassword />
          </AuthRoute>
        ),
      },
    ],
  },
]);

const App = () => {
  const { i18n } = useTranslation();
  const dir = useDir();

  useEffect(() => {
    document.documentElement.lang = i18n.language;
    document.documentElement.dir = dir;
  }, [i18n.language, dir]);

  return (
    <>
      <RouterProvider router={router} />
      <Toaster />
      <LanguageDialog />
    </>
  );
};

export default App;
