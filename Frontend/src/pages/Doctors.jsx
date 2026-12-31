import {
    useMemo,
    useState,
} from "react";

import {
    useSearchParams,
    Link,
} from "react-router-dom";

import PageHero from "../components/PageHero";

import {
    DOCTORS,
    DEPARTMENTS,
} from "../data/hospitalData";

export default function Doctors() {
    const [
        params,
    ] = useSearchParams();

    const initialDepartment =
        params.get(
            "department"
        ) || "";

    const [
        search,
        setSearch,
    ] = useState("");

    const [
        department,
        setDepartment,
    ] = useState(
        initialDepartment
    );

    const [
        language,
        setLanguage,
    ] = useState("");

    const filtered =
        useMemo(
            () =>
                DOCTORS.filter(
                    (
                        doctor
                    ) => {
                        const query =
                            search
                                .toLowerCase()
                                .trim();

                        const matchesSearch =
                            !query ||
                            doctor.name
                                .toLowerCase()
                                .includes(
                                    query
                                ) ||
                            doctor.specialty
                                .toLowerCase()
                                .includes(
                                    query
                                );

                        const matchesDepartment =
                            !department ||
                            doctor.department ===
                            department;

                        const matchesLanguage =
                            !language ||
                            doctor.languages.includes(
                                language
                            );

                        return (
                            matchesSearch &&
                            matchesDepartment &&
                            matchesLanguage
                        );
                    }
                ),
            [
                search,
                department,
                language,
            ]
        );

    return (
        <>
            <PageHero
                eyebrow="Our Specialists"
                title="Find a doctor"
            >
                Filter by specialty,
                name or the language
                you're most comfortable
                speaking.
            </PageHero>

            <section className="container-page py-16">
                <div className="card-ui grid gap-4 p-5 md:grid-cols-3">
                    <label className="text-sm text-muted">
                        Search by name
                        or specialty

                        <input
                            className="input-ui mt-2"
                            placeholder="e.g. cardiologist"
                            value={
                                search
                            }
                            onChange={(
                                event
                            ) =>
                                setSearch(
                                    event
                                        .target
                                        .value
                                )
                            }
                        />
                    </label>

                    <label className="text-sm text-muted">
                        Department

                        <select
                            className="input-ui mt-2"
                            value={
                                department
                            }
                            onChange={(
                                event
                            ) =>
                                setDepartment(
                                    event
                                        .target
                                        .value
                                )
                            }
                        >
                            <option value="">
                                All departments
                            </option>

                            {DEPARTMENTS.map(
                                (
                                    item
                                ) => (
                                    <option
                                        key={
                                            item.id
                                        }
                                        value={
                                            item.name
                                        }
                                    >
                                        {
                                            item.name
                                        }
                                    </option>
                                )
                            )}
                        </select>
                    </label>

                    <label className="text-sm text-muted">
                        Language spoken

                        <select
                            className="input-ui mt-2"
                            value={
                                language
                            }
                            onChange={(
                                event
                            ) =>
                                setLanguage(
                                    event
                                        .target
                                        .value
                                )
                            }
                        >
                            <option value="">
                                Any language
                            </option>

                            <option>
                                Nepali
                            </option>

                            <option>
                                English
                            </option>

                            <option>
                                Hindi
                            </option>
                        </select>
                    </label>
                </div>

                <p className="mt-6 text-sm text-muted">
                    {
                        filtered.length
                    }{" "}
                    doctors found
                </p>

                <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {filtered.map(
                        (
                            doctor
                        ) => (
                            <article
                                key={
                                    doctor.id
                                }
                                className="card-ui flex flex-col p-6 transition hover:border-orange-300 hover:shadow-lg"
                            >
                                <span className="grid size-16 place-items-center rounded-full bg-orange-100 font-display text-2xl text-orange-700">
                                    {
                                        doctor.name
                                            .replace(
                                                "Dr. ",
                                                ""
                                            )
                                            .charAt(
                                                0
                                            )
                                    }
                                </span>

                                <h2 className="mt-5 font-display text-xl">
                                    {
                                        doctor.name
                                    }
                                </h2>

                                <p className="mt-1 text-sm text-primary">
                                    {
                                        doctor.specialty
                                    }
                                </p>

                                <div className="mt-5 space-y-2 text-sm text-muted">
                                    <p>
                                        <strong className="text-black">
                                            Qualifications:
                                        </strong>{" "}
                                        {
                                            doctor.qualifications
                                        }
                                    </p>

                                    <p>
                                        <strong className="text-black">
                                            Experience:
                                        </strong>{" "}
                                        {
                                            doctor.experience
                                        }{" "}
                                        years
                                    </p>

                                    <p>
                                        <strong className="text-black">
                                            OPD:
                                        </strong>{" "}
                                        {
                                            doctor.opd
                                        }
                                    </p>

                                    <p>
                                        <strong className="text-black">
                                            Languages:
                                        </strong>{" "}
                                        {
                                            doctor.languages.join(
                                                ", "
                                            )
                                        }
                                    </p>

                                    <p>
                                        <strong className="text-black">
                                            Consultation:
                                        </strong>{" "}
                                        NPR{" "}
                                        {
                                            doctor.consultation
                                        }
                                    </p>
                                </div>

                                <Link
                                    to={`/appointment?doctor=${doctor.id}`}
                                    className="btn-primary mt-7 w-full"
                                >
                                    Book Appointment
                                </Link>
                            </article>
                        )
                    )}
                </div>
            </section>
        </>
    );
}