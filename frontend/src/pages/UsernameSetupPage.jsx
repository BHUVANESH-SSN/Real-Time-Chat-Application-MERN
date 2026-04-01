import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function UsernameSetupPage() {
  const navigate = useNavigate();
  const { user, updateUsername } = useAuth();
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSaving(true);

    try {
      await updateUsername(username);
      navigate("/chats", { replace: true });
    } catch (submissionError) {
      setError(
        submissionError.response?.data?.message || "Could not save that username",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-8">
      <div className="w-full max-w-2xl rounded-[2rem] border border-white/10 bg-slate-950/75 p-8 shadow-panel backdrop-blur sm:p-10">
        <p className="text-xs uppercase tracking-[0.35em] text-teal-300/80">
          One last step
        </p>
        <h1 className="mt-4 text-4xl font-semibold text-white">
          Choose your public username
        </h1>
        <p className="mt-4 text-sm leading-7 text-slate-400">
          Logged in as {user.email}. Your username must be unique and will be how
          other people find you in chat search.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Username
            </label>
            <input
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="example_user"
              className="w-full rounded-3xl border border-white/10 bg-white/5 px-5 py-4 text-white outline-none transition focus:border-teal-400"
            />
            <p className="mt-2 text-xs text-slate-500">
              Use 3-24 letters, numbers, or underscores.
            </p>
          </div>

          {error ? (
            <div className="rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={isSaving || !username.trim()}
            className="rounded-full bg-teal-500 px-6 py-3 font-semibold text-white transition hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? "Saving..." : "Save username"}
          </button>
        </form>
      </div>
    </main>
  );
}

export default UsernameSetupPage;
