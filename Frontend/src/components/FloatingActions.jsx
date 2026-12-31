import {
    CalendarDays,
    Phone,
} from "lucide-react";

import {
    Link,
} from "react-router-dom";

import {
    HOSPITAL,
} from "../data/hospitalData";

export default function FloatingActions() {
    return (
        <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2">
            <a
                href={`tel:${HOSPITAL.emergency}`}
                className="floating-shadow flex min-h-12 items-center gap-2 rounded-full bg-emergency px-6 font-semibold text-white"
            >
                <Phone
                    size={17}
                />

                Emergency
            </a>

            <Link
                to="/appointment"
                className="btn-primary floating-shadow"
            >
                <CalendarDays
                    size={17}
                />

                Book Appointment
            </Link>
        </div>
    );
}