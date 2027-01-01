import {
    useState,
} from "react";

import {
    useSearchParams,
    Link,
} from "react-router-dom";

import PageHero from "../components/PageHero";
import Pager from "../components/Pager";

import { useList } from "../services/useList";

export default function Doctors() {
    const [params, setParams] = useSearchParams();
    const department = params.get("department") || "";
    const setDepartment = (value) => setParams(value ? { department: value } : {}, { replace: true });

    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [language, setLanguage] = useState("");

    const { items, status } = useList("/doctors/doctors/", "No doctors listed yet.");
    const departments = useList("/doctors/specializations/").items;

    const doctors = items.map((d) => ({
        ...d,
        languages: d.languages.split(",").map((l) => l.trim()).filter(Boolean),
        opd: d.schedules.map((h) => `${h.day.slice(0, 3)} ${h.start.slice(0, 5)}–${h.end.slice(0, 5)}`).join(", "),
    }));
    const languages = [...new Set(doctors.flatMap((d) => d.languages))].sort();

    const query = search.toLowerCase().trim();
    const filtered = doctors.filter((d) =>
        (!query || `${d.name} ${d.specialization} ${d.title}`.toLowerCase().includes(query)) &&
        (!department || d.specialization === department) &&
        (!language || d.languages.includes(language))
    );

    // Filters can shrink the list, so keep the page number in range.
    const current = Math.min(page, Math.max(1, Math.ceil(filtered.length / 9)));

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

                            {departments.map(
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

                            {languages.map((l) => <option key={l}>{l}</option>)}
                        </select>
                    </label>
                </div>

                <p className="mt-6 text-sm text-muted" role="status">
                    {status || `${filtered.length} ${filtered.length === 1 ? "doctor" : "doctors"} found`}
                </p>

                <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {filtered.slice((current - 1) * 9, current * 9).map(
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
                                    {doctor.title || doctor.specialization}
                                </p>

                                <div className="mt-5 space-y-2 text-sm text-muted">
                                    <p><strong className="text-black">Qualifications:</strong> {doctor.qualification}</p>
                                    <p><strong className="text-black">Experience:</strong> {doctor.experience_years} years</p>
                                    {doctor.opd && <p><strong className="text-black">OPD:</strong> {doctor.opd}</p>}
                                    {doctor.languages.length > 0 && <p><strong className="text-black">Languages:</strong> {doctor.languages.join(", ")}</p>}
                                    {Number(doctor.consultation_fee) > 0 && <p><strong className="text-black">Consultation:</strong> NPR {Number(doctor.consultation_fee).toLocaleString()}</p>}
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
                <Pager page={current} count={filtered.length} size={9} onPage={setPage} />
            </section>
        </>
    );
}