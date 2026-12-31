import {
    Check,
} from "lucide-react";

import {
    Link,
} from "react-router-dom";

import PageHero from "../components/PageHero";

import {
    PACKAGES,
} from "../data/hospitalData";

export default function Packages() {
    return (
        <>
            <PageHero
                eyebrow="Preventive Care"
                title="Health checkup packages"
            >
                Half-day screenings
                with same-day reports
                and a consultant
                review. Fasting
                instructions are sent
                by SMS after booking.
            </PageHero>

            <section className="container-page grid gap-5 py-16 md:grid-cols-2 lg:grid-cols-3">
                {PACKAGES.map(
                    (
                        item
                    ) => (
                        <article
                            key={
                                item.id
                            }
                            className="card-ui flex flex-col p-6"
                        >
                            <h2 className="font-display text-2xl">
                                {
                                    item.name
                                }
                            </h2>

                            <p className="mt-2 text-sm text-muted">
                                {
                                    item.description
                                }
                            </p>

                            <div className="mt-5 font-display text-4xl text-primary">
                                NPR{" "}
                                {
                                    item.price.toLocaleString()
                                }
                            </div>

                            <ul className="mt-6 space-y-3">
                                {item.tests.map(
                                    (
                                        test
                                    ) => (
                                        <li
                                            key={
                                                test
                                            }
                                            className="flex gap-3 text-sm text-muted"
                                        >
                                            <Check
                                                className="shrink-0 text-primary"
                                                size={
                                                    18
                                                }
                                            />

                                            {test}
                                        </li>
                                    )
                                )}
                            </ul>

                            <Link
                                to="/appointment"
                                className="btn-primary mt-8 w-full"
                            >
                                Book Package
                            </Link>
                        </article>
                    )
                )}
            </section>
        </>
    );
}