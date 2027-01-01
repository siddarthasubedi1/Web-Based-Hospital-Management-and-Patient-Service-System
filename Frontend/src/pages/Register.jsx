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

export default function Register() {
    const {
        register,
    } = useAuth();

    const navigate =
        useNavigate();

    const [busy, setBusy] = useState(false);

    const [
        form,
        setForm,
    ] = useState({
        fullName:
            "",

        email:
            "",

        phone:
            "",

        password:
            "",

        confirm:
            "",
    });

    const [
        error,
        setError,
    ] = useState("");

    const set = (
        key,
        value
    ) => {
        setForm(
            (
                current
            ) => ({
                ...current,

                [key]:
                    value,
            })
        );
    };

    const submit =
        async (
            event
        ) => {
            event.preventDefault();

            setError("");

            if (
                form.password.length <
                8
            ) {
                return setError(
                    "Password must be at least 8 characters."
                );
            }

            if (
                form.password !==
                form.confirm
            ) {
                return setError(
                    "Passwords do not match."
                );
            }

            setBusy(true);

            try {
                await register(
                    form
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
            <div className="mx-auto max-w-xl card-ui p-8">
                <p className="eyebrow">
                    Patient portal
                </p>

                <h1 className="mt-3 font-display text-4xl">
                    Create an account
                </h1>

                <form
                    onSubmit={
                        submit
                    }
                    className="mt-7 grid gap-5 md:grid-cols-2"
                >
                    <label className="text-sm font-medium md:col-span-2">
                        Full name

                        <input
                            className="input-ui mt-2"
                            required
                            value={
                                form.fullName
                            }
                            onChange={(
                                event
                            ) =>
                                set(
                                    "fullName",
                                    event
                                        .target
                                        .value
                                )
                            }
                        />
                    </label>

                    <label className="text-sm font-medium">
                        Email

                        <input
                            type="email"
                            className="input-ui mt-2"
                            required
                            value={
                                form.email
                            }
                            onChange={(
                                event
                            ) =>
                                set(
                                    "email",
                                    event
                                        .target
                                        .value
                                )
                            }
                        />
                    </label>

                    <label className="text-sm font-medium">
                        Phone

                        <input
                            className="input-ui mt-2"
                            required
                            value={
                                form.phone
                            }
                            onChange={(
                                event
                            ) =>
                                set(
                                    "phone",
                                    event
                                        .target
                                        .value
                                )
                            }
                        />
                    </label>

                    <label className="text-sm font-medium">
                        Password

                        <input
                            type="password"
                            className="input-ui mt-2"
                            required
                            value={
                                form.password
                            }
                            onChange={(
                                event
                            ) =>
                                set(
                                    "password",
                                    event
                                        .target
                                        .value
                                )
                            }
                        />
                    </label>

                    <label className="text-sm font-medium">
                        Confirm password

                        <input
                            type="password"
                            className="input-ui mt-2"
                            required
                            value={
                                form.confirm
                            }
                            onChange={(
                                event
                            ) =>
                                set(
                                    "confirm",
                                    event
                                        .target
                                        .value
                                )
                            }
                        />
                    </label>

<label className="flex gap-2 text-sm"><input type="checkbox" required /> I accept the terms and conditions</label>
                    {error && (
                        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700 md:col-span-2">
                            {error}
                        </p>
                    )}

                    <button disabled={busy} className="btn-primary md:col-span-2 disabled:opacity-60">
                        {busy ? "Creating account…" : "Create Account"}
                    </button>
                </form>

                <p className="mt-5 text-center text-sm text-muted">
                    Already registered?{" "}

                    <Link
                        className="font-semibold text-primary"
                        to="/login"
                    >
                        Login
                    </Link>
                </p>
            </div>
        </section>
    );
}