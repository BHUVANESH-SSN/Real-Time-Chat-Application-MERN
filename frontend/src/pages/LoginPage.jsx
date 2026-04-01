import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function LoginPage() {
  const { user, isLoading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const error = searchParams.get("error");

  useEffect(() => {
    if (!isLoading && user) {
      navigate(user.username ? "/chats" : "/setup-username", { replace: true });
    }
  }, [isLoading, navigate, user]);

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-8">
      <div className="grid w-full max-w-6xl overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950/75 shadow-panel backdrop-blur lg:grid-cols-[1.15fr_0.85fr]">
        <section className="bg-mesh-glow px-8 py-12 sm:px-12 sm:py-16">
          <p className="text-xs uppercase tracking-[0.4em] text-teal-300/80">
            MERN Real-Time Chat
          </p>
          <h1 className="mt-6 max-w-xl text-5xl font-semibold leading-tight text-white">
            Real conversations with secure OAuth login and live Socket.io updates.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-slate-300">
            PulseChat gives you one-to-one messaging, searchable usernames, online
            presence, and typing indicators in a clean full-stack MERN app.
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {["Google OAuth", "GitHub OAuth", "Secure Cookie Sessions"].map((item) => (
              <div
                key={item}
                className="rounded-3xl border border-white/10 bg-white/5 px-5 py-4 text-sm text-slate-200"
              >
                {item}
              </div>
            ))}
          </div>
        </section>

        <section className="flex items-center justify-center px-8 py-12 sm:px-12">
          <div className="w-full max-w-md">
            <h2 className="text-3xl font-semibold text-white">Sign in to continue</h2>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              Choose your OAuth provider. If this is your first login, we will ask
              you to pick a unique username after authentication.
            </p>

            {error ? (
              <div className="mt-6 rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">
                Sign-in failed: {error}
              </div>
            ) : null}

            <div className="mt-8 space-y-4">
              <a
                href={`${API_URL}/auth/google`}
                className="flex w-full items-center justify-center rounded-full bg-white px-5 py-4 font-semibold text-slate-900 transition hover:bg-slate-200"
              >
                Continue with Google
              </a>
              <a
                href={`${API_URL}/auth/github`}
                className="flex w-full items-center justify-center rounded-full border border-white/10 bg-slate-900 px-5 py-4 font-semibold text-white transition hover:border-teal-400 hover:bg-slate-800"
              >
                Continue with GitHub
              </a>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default LoginPage;
