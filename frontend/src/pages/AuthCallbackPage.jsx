import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PageLoader from "../components/PageLoader";

function AuthCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  useEffect(() => {
    const syncSession = async () => {
      const error = searchParams.get("error");
      if (error) {
        navigate(`/login?error=${error}`, { replace: true });
        return;
      }

      await refreshUser();

      if (searchParams.get("setup") === "1") {
        navigate("/setup-username", { replace: true });
      } else {
        navigate("/chats", { replace: true });
      }
    };

    syncSession();
  }, [navigate, refreshUser, searchParams]);

  return <PageLoader label="Finalizing your sign-in..." />;
}

export default AuthCallbackPage;
