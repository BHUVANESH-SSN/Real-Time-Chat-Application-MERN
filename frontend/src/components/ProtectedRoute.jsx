import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PageLoader from "./PageLoader";

function ProtectedRoute({ children, allowMissingUsername = false }) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <PageLoader label="Checking your session..." />;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (!allowMissingUsername && !user.username) {
    return <Navigate to="/setup-username" replace />;
  }

  if (allowMissingUsername && user.username) {
    return <Navigate to="/chats" replace />;
  }

  return children;
}

export default ProtectedRoute;
