import axios from "axios";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useCaptain } from "../contexts/CaptainContext";
import VerifyEmail from "../components/VerifyEmail";
import Loading from "./Loading";
import { apiBase } from "../utils/api";

function CaptainProtectedWrapper({ children }) {
  const token = localStorage.getItem("token");
  const navigate = useNavigate();
  const location = useLocation();
  const { captain, setCaptain } = useCaptain();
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
      navigate("/captain/login");
      return;
    }

    axios
      .get(`${apiBase}/captain/profile`, {
        headers: {
          token: token,
        },
      })
      .then((response) => {
        if (response.status === 200) {
          const captain = response.data.captain;
          setCaptain(captain);
          localStorage.setItem(
            "userData",
            JSON.stringify({ type: "captain", data: captain, }));
        }
        setIsVerified(captain.emailVerified)
      })
      .catch((err) => {
        localStorage.removeItem("token");
        localStorage.removeItem("userData");
        navigate("/captain/login");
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
    return <VerifyEmail user={captain} role={"captain"} />;
  }

  return <>{children}</>;
}

export default CaptainProtectedWrapper;
