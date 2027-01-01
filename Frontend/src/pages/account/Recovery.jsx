import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../services/api";

const Box = ({ title, children }) => (
  <section className="container-page py-16">
    <div className="card-ui mx-auto grid max-w-md gap-4 p-8">
      <h1 className="font-display text-3xl">{title}</h1>
      {children}
    </div>
  </section>
);

const Problem = ({ text }) => text && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{text}</p>;
const LINK = "font-semibold text-primary";

function useSubmit(action) {
  const [state, setState] = useState({ busy: false, error: "", done: "" });
  const submit = async (e) => {
    e.preventDefault();
    setState({ busy: true, error: "", done: "" });
    try {
      const r = await action(Object.fromEntries(new FormData(e.target)));
      setState({ busy: false, error: "", done: r.message });
    } catch (err) {
      setState({ busy: false, error: err.message, done: "" });
    }
  };
  return { ...state, submit };
}

export function ForgotPassword() {
  const { busy, error, done, submit } = useSubmit((body) => api.post("/accounts/password-reset/", body));
  return (
    <Box title="Forgot password">
      {done ? <p role="status">{done} It works once, for 30 minutes.</p> : (
        <form onSubmit={submit} className="grid gap-4">
          <label className="text-sm font-medium">Email<input name="email" type="email" required className="input-ui mt-2" /></label>
          <Problem text={error} />
          <button disabled={busy} className="btn-primary disabled:opacity-60">{busy ? "Sending…" : "Send reset link"}</button>
        </form>
      )}
      <Link className={LINK} to="/login">Back to login</Link>
    </Box>
  );
}

export function ResetPassword() {
  const token = useSearchParams()[0].get("token");
  const { logout } = useAuth();
  const { busy, error, done, submit } = useSubmit(async (body) => {
    const r = await api.post("/accounts/password-reset/confirm/", { ...body, token });
    logout(); // the server has ended every session
    return r;
  });
  return (
    <Box title="Set a new password">
      {done ? <><p role="status">{done}</p><Link className="btn-primary" to="/login">Log in</Link></> : !token ? <Problem text="This reset link is incomplete." /> : (
        <form onSubmit={submit} className="grid gap-4">
          <label className="text-sm font-medium">New password<input name="password" type="password" required minLength={8} autoComplete="new-password" className="input-ui mt-2" /></label>
          <label className="text-sm font-medium">Repeat new password<input name="password2" type="password" required autoComplete="new-password" className="input-ui mt-2" /></label>
          <Problem text={error} />
          <button disabled={busy} className="btn-primary disabled:opacity-60">{busy ? "Saving…" : "Save password"}</button>
        </form>
      )}
      {!done && <Link className={LINK} to="/forgot-password">Request a new link</Link>}
    </Box>
  );
}

export function VerifyEmail() {
  const token = useSearchParams()[0].get("token");
  const { user, reloadUser } = useAuth();
  const [result, setResult] = useState(token ? null : { error: "This link is incomplete." });

  useEffect(() => {
    if (!token) return;
    api.post("/accounts/verify-email/", { token })
      .then((r) => { setResult({ message: r.message }); reloadUser().catch(() => {}); })
      .catch((e) => setResult({ error: e.message }));
    // Run once per link; reloadUser is a new function on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  return (
    <Box title="Email verification">
      {!result && <p role="status">Checking your link…</p>}
      {result?.message && <p role="status">{result.message}</p>}
      <Problem text={result?.error} />
      {result?.error && <p className="text-sm text-muted">You can send a new link from your profile.</p>}
      <Link className="btn-primary" to={user ? "/profile" : "/login"}>{user ? "Go to my profile" : "Log in"}</Link>
    </Box>
  );
}
