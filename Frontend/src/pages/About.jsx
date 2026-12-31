import aboutImage from "../assets/about-care.jpg";

export default function About() {
    const leadership = [
        [
            "Dr. Kiran Bhattarai",
            "Executive Director",
        ],

        [
            "Dr. Meera Joshi",
            "Chief Medical Officer",
        ],

        [
            "Suman Lamichhane",
            "Chief Nursing Officer",
        ],

        [
            "Dr. Prakash Subedi",
            "Director, Academics & Research",
        ],
    ];

    return (
        <>
            <section className="bg-ink py-20 text-white">
                <div className="container-page">
                    <p className="eyebrow">
                        About Us
                    </p>

                    <h1 className="mt-4 max-w-4xl font-display text-5xl font-semibold leading-tight sm:text-6xl">
                        Nearly four
                        decades of caring
                        for Pokhara
                    </h1>

                    <p className="mt-6 max-w-3xl text-lg leading-8 text-zinc-300">
                        We are a
                        not-for-profit,
                        community-owned
                        hospital built on
                        a simple belief:
                        excellent medicine
                        and genuine
                        kindness belong
                        together.
                    </p>
                </div>
            </section>

            <section className="container-page grid items-center gap-12 py-16 lg:grid-cols-2">
                <div>
                    <h2 className="font-display text-3xl">
                        Mission & vision
                    </h2>

                    <p className="mt-5 leading-7 text-muted">
                        Our mission is to
                        deliver safe,
                        affordable and
                        dignified
                        healthcare to
                        every patient who
                        walks through our
                        doors, regardless
                        of means.
                    </p>

                    <p className="mt-4 leading-7 text-muted">
                        Our vision is a
                        western Nepal
                        where no family
                        has to leave home
                        — or the country —
                        for advanced
                        treatment.
                    </p>

                    <h3 className="mt-8 font-display text-xl">
                        Accreditations &
                        awards
                    </h3>

                    <div className="mt-4 space-y-2 text-sm text-muted">
                        <p>
                            · Nepal
                            Healthcare
                            Accreditation
                            Board — Full
                            accreditation
                        </p>

                        <p>
                            · ISO 9001:2015
                            certified quality
                            management
                        </p>

                        <p>
                            · NABL-accredited
                            clinical
                            laboratory
                        </p>
                    </div>
                </div>

                <img
                    src={aboutImage}
                    alt="Green Pasture Hospital care team"
                    className="w-full rounded-[28px]"
                />
            </section>

            <section className="container-page pb-16">
                <h2 className="font-display text-3xl">
                    By the numbers
                </h2>

                <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                        [
                            "500+",
                            "Doctors & Specialists",
                        ],

                        [
                            "50,000+",
                            "Patients Treated",
                        ],

                        [
                            "420",
                            "Inpatient Beds",
                        ],

                        [
                            "38",
                            "Years of Service",
                        ],
                    ].map(
                        ([
                            value,
                            label,
                        ]) => (
                            <div
                                key={
                                    label
                                }
                                className="rounded-[24px] bg-warm p-6"
                            >
                                <div className="font-display text-4xl text-primary">
                                    {value}
                                </div>

                                <div className="mt-2 text-sm text-muted">
                                    {label}
                                </div>
                            </div>
                        )
                    )}
                </div>
            </section>

            <section className="container-page pb-16">
                <h2 className="font-display text-3xl">
                    Leadership
                </h2>

                <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {leadership.map(
                        ([
                            name,
                            role,
                        ]) => (
                            <article
                                key={
                                    name
                                }
                                className="card-ui p-6 transition hover:border-orange-300 hover:shadow-lg"
                            >
                                <h3 className="font-display text-xl">
                                    {name}
                                </h3>

                                <p className="mt-2 text-sm text-primary">
                                    {role}
                                </p>
                            </article>
                        )
                    )}
                </div>
            </section>

            <section className="container-page pb-20">
                <div className="rounded-[28px] bg-ink p-8 text-white md:p-12">
                    <h2 className="font-display text-3xl">
                        Community health
                        initiatives
                    </h2>

                    <p className="mt-4 max-w-3xl leading-7 text-zinc-300">
                        Every month our
                        teams run free
                        screening camps
                        in surrounding
                        villages,
                        subsidise dialysis
                        for low-income
                        patients and train
                        rural health
                        workers in
                        emergency
                        response.
                    </p>

                    <button className="btn-primary mt-7">
                        Partner with us
                    </button>
                </div>
            </section>
        </>
    );
}