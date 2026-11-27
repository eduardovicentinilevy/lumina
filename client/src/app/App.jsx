import { Navigate, Route, Routes } from "react-router-dom";
import { ThemeProvider } from "../theme/ThemeProvider";
import { ToastProvider } from "../ui/Toast";
import { AuthProvider } from "../features/auth/AuthProvider";
import { ProtectedRoute } from "../features/auth/ProtectedRoute";
import { PlatformProvider } from "../features/platform/PlatformProvider";
import { useEnabledFeatures } from "../features/platform/platform-context";
import { DashboardLayout } from "../features/shell/DashboardLayout";
import LandingPage from "../features/landing/LandingPage";
import LoginPage from "../features/auth/LoginPage";
import RegisterPage from "../features/auth/RegisterPage";

function AppRoutes() {
  const features = useEnabledFeatures();

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/registro" element={<RegisterPage />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        {features.map(({ id, path, component: Page }) =>
          path ? <Route key={id} path={path} element={<Page />} /> : <Route key={id} index element={<Page />} />
        )}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <PlatformProvider>
          <AuthProvider>
            <AppRoutes />
          </AuthProvider>
        </PlatformProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
