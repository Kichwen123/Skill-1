import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

// Keys must match the "role" values stored in MongoDB
export const ROLE_HOME = {
  jobseeker: "/job-seeker",
  employer: "/employer",
  admin: "/admin",
};

const PublicRoute = () => {
  const { isLoggedIn, user, isInitialized } = useSelector(
    (state) => state.auth
  );

  // Wait until the server has confirmed the login status
  if (!isInitialized) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  // Already logged in -> send them to their own dashboard
  if (isLoggedIn && user) {
    return <Navigate to={ROLE_HOME[user.role] || "/"} replace />;
  }

  // Logged out -> show the login / signup page
  return <Outlet />;
};

export default PublicRoute;