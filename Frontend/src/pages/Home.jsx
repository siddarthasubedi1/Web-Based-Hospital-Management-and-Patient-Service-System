import {
    Ambulance,
    CalendarDays,
    FlaskConical,
    HeartPulse,
    Search,
    Stethoscope,
    Users,
} from "lucide-react";

import {
    Link,
    useNavigate,
} from "react-router-dom";

import {
    useState,
} from "react";

import heroImage from "../assets/hero.png";
import aboutImage from "../assets/about-care.jpg";

import HomeLive from "../components/HomeLive";
import { useList } from "../services/useList";

export default function Home() {
    const navigate =
        useNavigate();

    const [
        specialty,
        setSpecialty,
    ] = useState("");

    const departments = useList("/doctors/specializations/").items;

    const searchDoctor = (
        event
    ) => {
        event.preventDefault();

        navigate(
            specialty
                ? `/doctors?department=${encodeURIComponent(
                    specialty
                )}`
                : "/doctors"
        );
    };

    const quickLinks = [
        {
            title:
                "Find a Doctor",

            icon:
                Stethoscope,

            to:
                "/doctors",
        },

        {
            title:
                "Book Appointment",

            icon:
                CalendarDays,

            to:
                "/appointment",
        },

        {
            title:
                "Emergency",

            icon:
                Ambulance,

            to:
                "/contact",
        },

        {
            title:
                "Lab Reports",

            icon:
                FlaskConical,

            to:
                "/contact",
        },

        {
            title:
                "International Patients",

            icon:
                Users,

            to:
                "/contact",
        },

        {
            title:
                "Health Checkups",

            icon:
                HeartPulse,

            to:
                "/packages",
        },
    ];

    return (
        <>
            <section
                className="relative overflow-hidden bg-cover bg-center text-white"
                style={{
                    backgroundImage:
                        `linear-gradient(rgba(8,8,8,.56), rgba(8,8,8,.56)), url(${heroImage})`,
                }}
            >
                <div className="container-page relative grid min-h-[650px] items-center gap-10 py-20 lg:grid-cols-[1.15fr_1fr] lg:py-28">
                    <div>
                        <p className="eyebrow">
                            Since 1988 ·
                            Pokhara, Nepal
                        </p>

                        <h1 className="mt-4 max-w-3xl font-display text-5xl font-semibold leading-[1.12] sm:text-6xl lg:text-[64px]">
                            Compassionate
                            care,
                            world-class
                            medicine —
                            close to home.
                        </h1>

                        <p className="mt-7 max-w-xl text-lg leading-8 text-zinc-300">
                            Green Pasture
                            Hospital brings
                            together 500+
                            specialists,
                            advanced
                            diagnostics and a
                            24/7 emergency team
                            so families across
                            western Nepal never
                            have to travel far
                            for expert care.
                        </p>

                        <div className="mt-8 flex flex-wrap gap-3">
                            <Link
                                to="/appointment"
                                className="btn-primary"
                            >
                                Book Appointment
                            </Link>

                            <Link
                                to="/doctors"
                                className="btn-outline-light"
                            >
                                Talk to a
                                Specialist
                            </Link>
                        </div>
                    </div>

                    <form
                        onSubmit={
                            searchDoctor
                        }
                        className="rounded-[28px] bg-black/85 p-7 backdrop-blur md:p-8"
                    >
                        <h2 className="font-display text-2xl">
                            Search a doctor
                        </h2>

                        <p className="mt-2 text-sm text-zinc-400">
                            Find the right
                            specialist in
                            seconds.
                        </p>

                        <label className="mt-7 block text-sm text-zinc-300">
                            Specialty

                            <select
                                value={
                                    specialty
                                }
                                onChange={(
                                    event
                                ) =>
                                    setSpecialty(
                                        event
                                            .target
                                            .value
                                    )
                                }
                                className="input-ui mt-2 text-black"
                            >
                                <option value="">
                                    All specialties
                                </option>

                                {departments.map(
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

                        <button className="btn-primary mt-4 w-full">
                            <Search
                                size={18}
                            />

                            Search doctors
                        </button>
                    </form>
                </div>
            </section>

            <section className="border-b border-border bg-white">
                <div className="container-page grid grid-cols-2 gap-3 py-8 sm:grid-cols-3 lg:grid-cols-6">
                    {quickLinks.map(
                        ({
                            title,
                            icon:
                            Icon,
                            to,
                        }) => (
                            <Link
                                key={
                                    title
                                }
                                to={to}
                                className="flex flex-col items-center gap-2 rounded-2xl border border-border p-4 text-center text-sm font-medium transition-colors hover:border-primary hover:text-primary"
                            >
                                <Icon
                                    className="text-primary"
                                    size={
                                        24
                                    }
                                />

                                {title}
                            </Link>
                        )
                    )}
                </div>
            </section>

            <section className="container-page grid items-center gap-12 py-20 lg:grid-cols-2">
                <div>
                    <p className="eyebrow">
                        About the
                        hospital
                    </p>

                    <h2 className="mt-3 font-display text-3xl sm:text-4xl">
                        Nearly four
                        decades of caring
                        for Pokhara's
                        families
                    </h2>

                    <p className="mt-5 text-base leading-7 text-muted">
                        What began as a
                        20-bed community
                        clinic is today a
                        420-bed
                        multi-specialty
                        hospital,
                        accredited by the
                        Nepal Healthcare
                        Accreditation Board
                        and ISO 9001:2015
                        certified.
                    </p>

                    <p className="mt-5 text-base leading-7 text-muted">
                        Our promise has
                        not changed: treat
                        every patient the
                        way we would want
                        our own family
                        treated.
                    </p>

                    <Link
                        to="/about"
                        className="btn-outline-dark mt-7"
                    >
                        About Our
                        Hospital
                    </Link>

                    <dl className="mt-6 grid grid-cols-2 gap-3">
                        <div className="rounded-2xl bg-warm p-5">
                            <dt className="font-display text-3xl text-primary">
                                500+
                            </dt>

                            <dd className="mt-1 text-sm text-muted">
                                Doctors &
                                Specialists
                            </dd>
                        </div>

                        <div className="rounded-2xl bg-warm p-5">
                            <dt className="font-display text-3xl text-primary">
                                420
                            </dt>

                            <dd className="mt-1 text-sm text-muted">
                                Inpatient Beds
                            </dd>
                        </div>

                        <div className="rounded-2xl bg-warm p-5">
                            <dt className="font-display text-3xl text-primary">
                                50,000+
                            </dt>

                            <dd className="mt-1 text-sm text-muted">
                                Patients
                                Treated
                            </dd>
                        </div>

                        <div className="rounded-2xl bg-warm p-5">
                            <dt className="font-display text-3xl text-primary">
                                38
                            </dt>

                            <dd className="mt-1 text-sm text-muted">
                                Years of
                                Service
                            </dd>
                        </div>
                    </dl>
                </div>

                <img
                    src={aboutImage}
                    alt="Doctors speaking with a patient"
                    className="h-full max-h-[610px] w-full rounded-[28px] object-cover"
                />
            </section>

            <HomeLive departments={departments} />
        </>
    );
}