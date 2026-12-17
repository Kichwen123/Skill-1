import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { ROLE_HOME } from "./PublicRoute";

const ProtectedRoute = ({ allowedRoles }) => {
  const { isLoggedIn, user, isInitialized } = useSelector(
    (state) => state.auth
  );
  const location = useLocation();

  // Wait for the server check, so stale Redux data is never trusted
  if (!isInitialized) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  // Not logged in -> login page, carrying the message
  if (!isLoggedIn || !user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location,
          message: "You have to be logged in to access the dashboard",
        }}
      />
    );
  }

  // Wrong role -> send them to THEIR OWN dashboard
  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={ROLE_HOME[user.role] || "/"} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;