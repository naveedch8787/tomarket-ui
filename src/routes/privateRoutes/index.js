import { Navigate, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { useUser } from "context/userContext";

const PrivateRoute = ({ children }) => {
  const { user } = useUser();
  const location = useLocation();

  useEffect(() => {
    const trackLogin = async () => {
      if (user?.isAuthenticated) {
        const params = new URLSearchParams(location.search);
        const token = params.get("token");

        if (token) {
          try {
            const url = `${process.env.REACT_APP_API_URL}/reports/track-login`;
            const data = JSON.stringify({ token });
            navigator.sendBeacon(url, data);
          } catch (err) {
            console.error("Failed to track login beacon:", err);
          } finally {
            const cleanUrl = new URL(window.location.href);
            cleanUrl.searchParams.delete("token");
            window.history.replaceState(null, "", cleanUrl.toString());
          }
        }
      }
    };

    trackLogin();
  }, [user, location]);

  if (user?.isAuthenticated) {
    return children;
  }

  // Preserve token in redirect if present
  const params = new URLSearchParams(location.search);
  const token = params.get("token");

  return <Navigate to={`/authentication/sign-in${token ? `?token=${token}` : ""}`} replace />;
};

export default PrivateRoute;
