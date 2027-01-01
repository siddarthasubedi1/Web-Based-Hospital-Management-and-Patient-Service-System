import {
    useState,
} from "react";

import {
    Clock,
    Mail,
    MapPin,
    Phone,
} from "lucide-react";

import PageHero from "../components/PageHero";
import { api } from "../services/api";

import {
    HOSPITAL,
} from "../data/hospitalData";

export default function Contact() {
    const [
        sent,
        setSent,
    ] = useState(false);

    const [state, setState] = useState({ busy: false, error: "" });

    const submit = async (event) => {
        event.preventDefault();
        setState({ busy: true, error: "" });
        try {
            await api.post("/website/contact/", Object.fromEntries(new FormData(event.target)));
            setSent(true);
            setState({ busy: false, error: "" });
        } catch (err) {
            setState({ busy: false, error: err.message });
        }
    };

    const info = [
        [
            MapPin,
            "Address",
            HOSPITAL.address,
        ],

        [
            Phone,
            "General line",
            HOSPITAL.phone,
        ],

        [
            Mail,
            "Email",
            HOSPITAL.email,
        ],

        [
            Clock,
            "Opening hours",
            "Open 24 hours, every day",
        ],
    ];

    return (
        <>
            <PageHero
                eyebrow="Reach us"
                title="Contact Green Pasture Hospital"
            >
                Our team can help
                with appointments,
                directions,
                international patient
                support and general
                enquiries.
            </PageHero>

            <section className="container-page grid gap-10 py-16 lg:grid-cols-[.85fr_1.15fr]">
                <div className="space-y-4">
                    <div className="rounded-[24px] bg-red-50 p-6">
                        <p className="eyebrow text-emergency">
                            24/7 emergency
                        </p>

                        <a
                            href={`tel:${HOSPITAL.emergency}`}
                            className="mt-3 block font-display text-3xl text-emergency"
                        >
                            {
                                HOSPITAL.emergency
                            }
                        </a>

                        <p className="mt-2 text-sm text-red-700">
                            Call immediately
                            for urgent or
                            life-threatening
                            medical
                            situations.
                        </p>
                    </div>

                    {info.map(
                        ([
                            Icon,
                            label,
                            value,
                        ]) => (
                            <div
                                key={
                                    label
                                }
                                className="card-ui flex gap-4 p-5"
                            >
                                <Icon className="text-primary" />

                                <div>
                                    <span className="text-xs uppercase tracking-wider text-muted">
                                        {label}
                                    </span>

                                    <p className="mt-1 font-medium">
                                        {value}
                                    </p>
                                </div>
                            </div>
                        )
                    )}
                </div>

                {sent ? (
                    <div className="card-ui p-10 text-center">
                        <h2 className="font-display text-3xl">
                            Message sent
                        </h2>

                        <p className="mt-3 text-muted">
                            Thank you. Our
                            team will respond
                            as soon as
                            possible.
                        </p>

                        <button
                            onClick={() =>
                                setSent(
                                    false
                                )
                            }
                            className="btn-primary mt-6"
                        >
                            Send another
                        </button>
                    </div>
                ) : (
                    <form
                        onSubmit={submit}
                        className="card-ui grid gap-5 p-7"
                    >
                        <h2 className="font-display text-3xl">
                            Send a message
                        </h2>

                        <input
                            className="input-ui"
                            required
                            name="name"
                            aria-label="Full name"
                            placeholder="Full name"
                        />

                        <input
                            className="input-ui"
                            type="email"
                            required
                            name="email"
                            aria-label="Email"
                            placeholder="Email"
                        />

                        <input
                            className="input-ui"
                            required
                            name="phone"
                            aria-label="Phone"
                            placeholder="Phone"
                        />

                        <textarea
                            className="input-ui min-h-36"
                            required
                            name="message"
                            aria-label="How can we help?"
                            placeholder="How can we help?"
                        />

                        {state.error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{state.error}</p>}

                        <button disabled={state.busy} className="btn-primary disabled:opacity-60">
                            {state.busy ? "Sending…" : "Send Message"}
                        </button>
                    </form>
                )}
            </section>
        </>
    );
}