import axios from "axios";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useUser } from "../contexts/UserContext";
import VerifyEmail from "../components/VerifyEmail";
import Loading from "./Loading";

function UserProtectedWrapper({ children }) {
  const token = localStorage.getItem("token");
  const navigate = useNavigate();
  const location = useLocation();
  const { user, setUser } = useUser();
  const disableAuth = import.meta.env.VITE_DISABLE_AUTH === "true";
  const isDispatchRoute = location.pathname === "/dispatch";

  const [loading, setLoading] = useState(true);
  const [isVerified, setIsVerified] = useState(null);

  useEffect(() => {
    if (disableAuth && isDispatchRoute) {
      setLoading(false);
      return;
    }

    if (!token) {
      navigate("/login");
      return;
    }

    setLoading(true);
    axios
      .get(`${import.meta.env.VITE_SERVER_URL}/user/profile`, {
        headers: {
          token: token,
        },
      })
      .then((response) => {
        if (response.status === 200) {
          const user = response.data.user;
          setUser(user);
          localStorage.setItem(
            "userData",
            JSON.stringify({ type: "user", data: user })
          );
          setIsVerified(user.emailVerified);
        }
      })
      .catch(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("userData");
        navigate("/login");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [disableAuth, isDispatchRoute, navigate, token]);

  if (disableAuth && isDispatchRoute) {
    return <>{children}</>;
  }

  if (loading) return <Loading />;

  if (isVerified === false) {
    return <VerifyEmail user={user} role={"user"} />;
  }

  return <>{children}</>;
}


export default UserProtectedWrapper;
