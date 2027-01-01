import {
    useState,
} from "react";

import {
    Link,
    useNavigate,
} from "react-router-dom";

import {
    useAuth,
} from "../context/AuthContext";

export default function Login() {
    const {
        login,
    } = useAuth();

    const navigate =
        useNavigate();

    const [busy, setBusy] = useState(false);

    const [
        identifier,
        setIdentifier,
    ] = useState("");

    const [
        password,
        setPassword,
    ] = useState("");

    const [
        error,
        setError,
    ] = useState("");

    const submit =
        async (
            event
        ) => {
            event.preventDefault();

            setError("");

            setBusy(true);

            try {
                await login(
                    identifier,
                    password
                );

                navigate(
                    "/dashboard"
                );
            } catch (
            err
            ) {
                setError(
                    err.message
                );
            } finally {
                setBusy(false);
            }
        };

    return (
        <section className="container-page py-16">
            <div className="mx-auto max-w-md card-ui p-8">
                <p className="eyebrow">
                    Patient portal
                </p>

                <h1 className="mt-3 font-display text-4xl">
                    Login
                </h1>

                <p className="mt-3 text-sm text-muted">
                    Use your email or
                    phone number to
                    access your account.
                </p>

                <form
                    onSubmit={
                        submit
                    }
                    className="mt-7 space-y-5"
                >
                    <label className="block text-sm font-medium">
                        Email or phone

                        <input
                            className="input-ui mt-2"
                            required
                            value={
                                identifier
                            }
                            onChange={(
                                event
                            ) =>
                                setIdentifier(
                                    event
                                        .target
                                        .value
                                )
                            }
                        />
                    </label>

                    <label className="block text-sm font-medium">
                        Password

                        <input
                            type="password"
                            className="input-ui mt-2"
                            required
                            value={
                                password
                            }
                            onChange={(
                                event
                            ) =>
                                setPassword(
                                    event
                                        .target
                                        .value
                                )
                            }
                        />
                    </label>

                    {error && (
                        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                            {error}
                        </p>
                    )}

                    <button disabled={busy} className="btn-primary w-full disabled:opacity-60">
                        {busy ? "Logging in…" : "Login"}
                    </button>

                    <Link className="block text-center text-sm font-semibold text-primary" to="/forgot-password">Forgot password?</Link>
                </form>

                <p className="mt-5 text-center text-sm text-muted">
                    New patient?{" "}

                    <Link
                        className="font-semibold text-primary"
                        to="/register"
                    >
                        Create an account
                    </Link>
                </p>
            </div>
        </section>
    );
}