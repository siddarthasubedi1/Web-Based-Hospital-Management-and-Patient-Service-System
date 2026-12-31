import {
    useState,
} from "react";

import {
    useSearchParams,
} from "react-router-dom";

import {
    useAuth,
} from "../context/AuthContext";

import {
    DEPARTMENTS,
    DOCTORS,
} from "../data/hospitalData";

export default function Appointment() {
    const {
        user,
    } = useAuth();

    const [
        params,
    ] = useSearchParams();

    const selectedDoctor =
        Number(
            params.get(
                "doctor"
            ) || 0
        );

    const initialDoctor =
        DOCTORS.find(
            (
                doctor
            ) =>
                doctor.id ===
                selectedDoctor
        );

    const [
        submitted,
        setSubmitted,
    ] = useState(false);

    const [
        form,
        setForm,
    ] = useState({
        name:
            user?.fullName ||
            "",

        phone:
            user?.phone ||
            "",

        email:
            user?.email ||
            "",

        department:
            initialDoctor?.department ||
            "",

        doctor:
            initialDoctor?.id ||
            "",

        date:
            "",

        time:
            "",

        type:
            "In Person",

        reason:
            "",
    });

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

    const availableDoctors =
        DOCTORS.filter(
            (
                doctor
            ) =>
                !form.department ||
                doctor.department ===
                form.department
        );

    const submit = (
        event
    ) => {
        event.preventDefault();

        const existing =
            JSON.parse(
                localStorage.getItem(
                    "gph.appointments"
                ) || "[]"
            );

        const appointment = {
            id:
                Date.now(),

            userId:
                user?.id ||
                null,

            name:
                form.name,

            phone:
                form.phone,

            email:
                form.email,

            department:
                form.department,

            doctor:
                Number(
                    form.doctor
                ) || null,

            date:
                form.date,

            time:
                form.time,

            type:
                form.type,

            reason:
                form.reason,

            status:
                "Requested",
        };

        localStorage.setItem(
            "gph.appointments",
            JSON.stringify([
                appointment,
                ...existing,
            ])
        );

        setSubmitted(
            true
        );
    };

    if (submitted) {
        return (
            <section className="container-page py-20">
                <div className="mx-auto max-w-2xl card-ui p-10 text-center">
                    <div className="mx-auto grid size-14 place-items-center rounded-full bg-green-100 text-2xl font-bold text-green-700">
                        ✓
                    </div>

                    <h1 className="mt-5 font-display text-3xl">
                        Appointment
                        requested
                    </h1>

                    <p className="mt-3 text-muted">
                        Thank you,{" "}
                        {
                            form.name
                        }. We received your
                        preferred date and
                        time.
                    </p>

                    <p className="mt-2 text-sm text-muted">
                        The exact appointment
                        should be confirmed by
                        the hospital before you
                        travel.
                    </p>

                    <button
                        className="btn-primary mt-6"
                        onClick={() =>
                            setSubmitted(
                                false
                            )
                        }
                    >
                        Book Another
                    </button>
                </div>
            </section>
        );
    }

    return (
        <section className="container-page py-12">
            <div className="mx-auto max-w-3xl">
                <h1 className="font-display text-4xl">
                    Book an
                    appointment
                </h1>

                <p className="mt-3 text-muted">
                    Tell us who you'd
                    like to see and when.
                    We'll confirm the
                    exact slot by phone.
                </p>

                <form
                    onSubmit={
                        submit
                    }
                    className="card-ui mt-8 grid gap-5 p-6 md:grid-cols-2"
                >
                    <label className="text-sm font-medium">
                        Patient name

                        <input
                            className="input-ui mt-2"
                            required
                            value={
                                form.name
                            }
                            onChange={(
                                event
                            ) =>
                                set(
                                    "name",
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

                    <label className="text-sm font-medium md:col-span-2">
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
                        Department

                        <select
                            className="input-ui mt-2"
                            value={
                                form.department
                            }
                            onChange={(
                                event
                            ) => {
                                set(
                                    "department",
                                    event
                                        .target
                                        .value
                                );

                                set(
                                    "doctor",
                                    ""
                                );
                            }}
                        >
                            <option value="">
                                Any department
                            </option>

                            {DEPARTMENTS.map(
                                (
                                    department
                                ) => (
                                    <option
                                        key={
                                            department.id
                                        }
                                        value={
                                            department.name
                                        }
                                    >
                                        {
                                            department.name
                                        }
                                    </option>
                                )
                            )}
                        </select>
                    </label>

                    <label className="text-sm font-medium">
                        Doctor

                        <select
                            className="input-ui mt-2"
                            value={
                                form.doctor
                            }
                            onChange={(
                                event
                            ) =>
                                set(
                                    "doctor",
                                    event
                                        .target
                                        .value
                                )
                            }
                        >
                            <option value="">
                                First available
                            </option>

                            {availableDoctors.map(
                                (
                                    doctor
                                ) => (
                                    <option
                                        key={
                                            doctor.id
                                        }
                                        value={
                                            doctor.id
                                        }
                                    >
                                        {
                                            doctor.name
                                        }
                                    </option>
                                )
                            )}
                        </select>
                    </label>

                    <label className="text-sm font-medium">
                        Preferred date

                        <input
                            type="date"
                            className="input-ui mt-2"
                            required
                            value={
                                form.date
                            }
                            onChange={(
                                event
                            ) =>
                                set(
                                    "date",
                                    event
                                        .target
                                        .value
                                )
                            }
                        />
                    </label>

                    <label className="text-sm font-medium">
                        Preferred time

                        <input
                            type="time"
                            className="input-ui mt-2"
                            required
                            value={
                                form.time
                            }
                            onChange={(
                                event
                            ) =>
                                set(
                                    "time",
                                    event
                                        .target
                                        .value
                                )
                            }
                        />
                    </label>

                    <fieldset className="md:col-span-2">
                        <legend className="text-sm font-medium">
                            Consultation
                            type
                        </legend>

                        <div className="mt-2 flex flex-wrap gap-3">
                            {[
                                "In Person",
                                "Online Consultation",
                            ].map(
                                (
                                    type
                                ) => (
                                    <label
                                        key={
                                            type
                                        }
                                        className="flex items-center gap-2 rounded-full border border-border px-4 py-3 text-sm"
                                    >
                                        <input
                                            type="radio"
                                            checked={
                                                form.type ===
                                                type
                                            }
                                            onChange={() =>
                                                set(
                                                    "type",
                                                    type
                                                )
                                            }
                                        />

                                        {type}
                                    </label>
                                )
                            )}
                        </div>
                    </fieldset>

                    <label className="text-sm font-medium md:col-span-2">
                        Reason for visit

                        <textarea
                            className="input-ui mt-2 min-h-32"
                            required
                            placeholder="Briefly describe your symptoms or the follow-up you need."
                            value={
                                form.reason
                            }
                            onChange={(
                                event
                            ) =>
                                set(
                                    "reason",
                                    event
                                        .target
                                        .value
                                )
                            }
                        />
                    </label>

                    <button className="btn-primary md:col-span-2">
                        Request Appointment
                    </button>
                </form>
            </div>
        </section>
    );
}