
/*
When someone accesses /profile:
1. React Router checks our ProtectedRoute component before rendering Profile.
2. It checks whether an access token exists in our token store.
3. If no token exists → redirect to /login.
4. If a token exists → allow access to the Profile component.
5. Profile makes the /user/profile API request.
6. Backend middleware verifies the token.
7. If the token is invalid or expired, our response interceptor handles it.

*/

import { Navigate, Outlet } from "react-router-dom";
import { getAccessToken } from "../tokenStore";

function ProtectedRoute() {
    console.log("Running protected route check ");
  const accessToken = getAccessToken();

  if (!accessToken) {
    console.log("Access token required")
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;