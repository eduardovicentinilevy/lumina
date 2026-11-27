import { Navigate, useLocation } from "react-router-dom";
import { PageSkeleton } from "../../ui";
import { useAuth } from "./auth-context";

export function ProtectedRoute({ children }) {
  const { session, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="container" style={{ paddingTop: 48 }}>
        <PageSkeleton />
      </div>
    );
  }
  if (!session) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  return children;
}
