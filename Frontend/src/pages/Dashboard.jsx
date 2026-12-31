import {
    CalendarDays,
    LogOut,
    UserRound,
} from "lucide-react";

import {
    Link,
    useNavigate,
} from "react-router-dom";

import {
    useAuth,
} from "../context/AuthContext";

import {
    DOCTORS,
} from "../data/hospitalData";

export default function Dashboard() {
    const {
        user,
        ready,
        logout,
    } = useAuth();

    const navigate =
        useNavigate();

    if (!ready) {
        return null;
    }

    if (!user) {
        setTimeout(
            () =>
                navigate(
                    "/login"
                ),
            0
        );

        return null;
    }

    const all =
        JSON.parse(
            localStorage.getItem(
                "gph.appointments"
            ) || "[]"
        );

    const mine =
        all.filter(
            (
                appointment
            ) =>
                appointment.userId ===
                user.id ||
                appointment.email ===
                user.email
        );

    const signOut = () => {
        logout();

        navigate("/");
    };

    return (
        <section className="container-page py-16">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div>
                    <p className="eyebrow">
                        Patient portal
                    </p>

                    <h1 className="mt-2 font-display text-4xl">
                        Welcome,{" "}
                        {
                            user.fullName
                        }
                    </h1>
                </div>

                <button
                    onClick={
                        signOut
                    }
                    className="btn-outline-dark"
                >
                    <LogOut
                        size={17}
                    />

                    Logout
                </button>
            </div>

            <div className="mt-9 grid gap-8 lg:grid-cols-[280px_1fr]">
                <aside className="card-ui h-fit p-6">
                    <span className="grid size-16 place-items-center rounded-full bg-orange-50 text-primary">
                        <UserRound />
                    </span>

                    <h2 className="mt-4 font-display text-xl">
                        {
                            user.fullName
                        }
                    </h2>

                    <p className="mt-1 text-sm text-muted">
                        {
                            user.email
                        }
                    </p>

                    <p className="text-sm text-muted">
                        {
                            user.phone
                        }
                    </p>

                    <Link
                        to="/appointment"
                        className="btn-primary mt-6 w-full"
                    >
                        New Appointment
                    </Link>

                    <Link
                        to="/pay-bill"
                        className="btn-outline-dark mt-3 w-full"
                    >
                        Pay a Bill
                    </Link>
                </aside>

                <div>
                    <h2 className="font-display text-2xl">
                        Appointment
                        requests
                    </h2>

                    {mine.length ? (
                        <div className="mt-5 space-y-4">
                            {mine.map(
                                (
                                    appointment
                                ) => {
                                    const doctor =
                                        DOCTORS.find(
                                            (
                                                item
                                            ) =>
                                                item.id ===
                                                appointment.doctor
                                        );

                                    return (
                                        <article
                                            key={
                                                appointment.id
                                            }
                                            className="card-ui p-6"
                                        >
                                            <div className="flex flex-col justify-between gap-4 md:flex-row">
                                                <div>
                                                    <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-primary">
                                                        {
                                                            appointment.status
                                                        }
                                                    </span>

                                                    <h3 className="mt-3 font-display text-xl">
                                                        {doctor?.name ||
                                                            "First available doctor"}
                                                    </h3>

                                                    <p className="mt-1 text-sm text-muted">
                                                        {appointment.department ||
                                                            "Any department"}{" "}
                                                        ·{" "}
                                                        {
                                                            appointment.type
                                                        }
                                                    </p>

                                                    <p className="mt-3 text-sm">
                                                        {
                                                            appointment.reason
                                                        }
                                                    </p>
                                                </div>

                                                <div className="text-sm text-muted">
                                                    {
                                                        appointment.date
                                                    }

                                                    <br />

                                                    {
                                                        appointment.time
                                                    }
                                                </div>
                                            </div>
                                        </article>
                                    );
                                }
                            )}
                        </div>
                    ) : (
                        <div className="card-ui mt-5 p-10 text-center">
                            <CalendarDays
                                className="mx-auto text-primary"
                                size={
                                    36
                                }
                            />

                            <h3 className="mt-4 font-display text-xl">
                                No appointments
                                yet
                            </h3>

                            <p className="mt-2 text-sm text-muted">
                                Your requests
                                will appear here
                                after booking.
                            </p>

                            <Link
                                to="/appointment"
                                className="btn-primary mt-5"
                            >
                                Book Appointment
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}