import {
    useState,
} from "react";

import {
    ShieldCheck,
} from "lucide-react";

import {
    useAuth,
} from "../context/AuthContext";

export default function PayBill() {
    const {
        user,
    } = useAuth();

    const [
        sent,
        setSent,
    ] = useState(false);

    const submit = (
        event
    ) => {
        event.preventDefault();

        setSent(true);
    };

    if (sent) {
        return (
            <section className="container-page py-20">
                <div className="mx-auto max-w-2xl card-ui p-10 text-center">
                    <div className="mx-auto grid size-14 place-items-center rounded-full bg-green-100 font-bold text-green-700">
                        ✓
                    </div>

                    <h1 className="mt-5 font-display text-3xl">
                        Ready for eSewa
                    </h1>

                    <p className="mt-3 text-muted">
                        This front-end demo
                        has prepared the
                        payment request.
                    </p>

                    <p className="mt-2 text-sm text-muted">
                        A production version
                        must create and verify
                        eSewa payments on the
                        server.
                    </p>

                    <button
                        className="btn-primary mt-6"
                        onClick={() =>
                            setSent(
                                false
                            )
                        }
                    >
                        Make Another
                        Payment
                    </button>
                </div>
            </section>
        );
    }

    return (
        <section className="container-page py-14">
            <div className="mx-auto max-w-3xl">
                <p className="eyebrow">
                    Online Payment
                </p>

                <h1 className="mt-3 font-display text-4xl">
                    Pay your bill
                </h1>

                <p className="mt-3 text-muted">
                    Settle consultation
                    fees, lab charges,
                    package bookings or
                    admission deposits in
                    a few taps.
                </p>

                <div className="mt-7 inline-flex items-center gap-3 rounded-[22px] border border-border px-5 py-4">
                    <span className="grid size-10 place-items-center rounded-full bg-green-600 font-bold text-white">
                        e
                    </span>

                    <div>
                        <strong className="block">
                            Payments powered
                            by eSewa
                        </strong>

                        <span className="text-sm text-muted">
                            Verified
                            server-side before
                            confirmation
                        </span>
                    </div>
                </div>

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
                            defaultValue={
                                user?.fullName ||
                                ""
                            }
                        />
                    </label>

                    <label className="text-sm font-medium">
                        Patient / bill
                        number

                        <input
                            className="input-ui mt-2"
                            required
                            placeholder="P82013221"
                        />
                    </label>

                    <label className="text-sm font-medium md:col-span-2">
                        Phone or email

                        <input
                            className="input-ui mt-2"
                            required
                            defaultValue={
                                user?.phone ||
                                user?.email ||
                                ""
                            }
                        />
                    </label>

                    <label className="text-sm font-medium">
                        Purpose of payment

                        <select className="input-ui mt-2">
                            <option>
                                OPD /
                                Consultation
                            </option>

                            <option>
                                Laboratory
                            </option>

                            <option>
                                Health Package
                            </option>

                            <option>
                                Admission
                                Deposit
                            </option>

                            <option>
                                Other
                            </option>
                        </select>
                    </label>

                    <label className="text-sm font-medium">
                        Amount (NPR)

                        <input
                            type="number"
                            min="1"
                            required
                            className="input-ui mt-2"
                        />
                    </label>

                    <button className="btn-primary md:col-span-2">
                        Continue to eSewa
                    </button>

                    <p className="flex gap-2 text-xs leading-5 text-muted md:col-span-2">
                        <ShieldCheck
                            className="shrink-0 text-primary"
                            size={
                                18
                            }
                        />

                        Your payment is
                        processed on eSewa's
                        secure checkout. We
                        never see or store
                        your eSewa credentials
                        — only the transaction
                        reference.
                    </p>
                </form>
            </div>
        </section>
    );
}