import {
    Link,
} from "react-router-dom";

import PageHero from "../components/PageHero";

import {
    DEPARTMENTS,
} from "../data/hospitalData";

export default function Departments() {
    return (
        <>
            <PageHero
                eyebrow="Centers of Excellence"
                title="Our departments"
            >
                Multidisciplinary
                teams, shared tumour
                and surgical boards,
                and a single medical
                record — so your
                specialists always
                work together.
            </PageHero>

            <section className="container-page space-y-5 py-16">
                {DEPARTMENTS.map(
                    (
                        department
                    ) => (
                        <article
                            key={
                                department.id
                            }
                            className="card-ui grid gap-8 p-6 lg:grid-cols-[1.25fr_1fr]"
                        >
                            <div>
                                <h2 className="font-display text-2xl">
                                    {
                                        department.name
                                    }
                                </h2>

                                <p className="mt-2 text-muted">
                                    {
                                        department.summary
                                    }
                                </p>

                                <div className="mt-6">
                                    <p className="eyebrow">
                                        Conditions
                                        Treated
                                    </p>

                                    <p className="mt-3 text-sm leading-6 text-muted">
                                        Acute and
                                        chronic
                                        conditions
                                        managed by
                                        consultant-led
                                        teams, with
                                        day-care,
                                        inpatient and
                                        follow-up
                                        pathways
                                        designed around
                                        each patient.
                                    </p>
                                </div>

                                <div className="mt-5">
                                    <p className="eyebrow">
                                        Technology
                                    </p>

                                    <p className="mt-3 text-sm leading-6 text-muted">
                                        Supported by
                                        our 3T MRI,
                                        128-slice CT,
                                        digital cath
                                        lab,
                                        NABL-accredited
                                        lab and modular
                                        operating
                                        theatres.
                                    </p>
                                </div>
                            </div>

                            <div className="rounded-[24px] bg-warm p-6">
                                <p className="eyebrow">
                                    Team
                                </p>

                                <h3 className="mt-4 text-lg font-semibold">
                                    {
                                        department.doctor
                                    }
                                </h3>

                                <p className="text-sm text-muted">
                                    {
                                        department.role
                                    }
                                </p>

                                <div className="mt-6 flex flex-wrap gap-3">
                                    <Link
                                        to="/doctors"
                                        className="btn-outline-dark"
                                    >
                                        See doctors
                                    </Link>

                                    <Link
                                        to="/appointment"
                                        className="btn-primary"
                                    >
                                        Book Appointment
                                    </Link>
                                </div>
                            </div>
                        </article>
                    )
                )}
            </section>
        </>
    );
}