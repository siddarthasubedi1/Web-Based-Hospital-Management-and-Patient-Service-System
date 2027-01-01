import {
  Mail,
  MapPin,
  Phone,
} from "lucide-react";

import { Link } from "react-router-dom";

import {
  HOSPITAL,
} from "../data/hospitalData";

import { useList } from "../services/useList";

export default function Footer() {
  const departments = useList("/doctors/specializations/").items;
  const social = HOSPITAL.social.filter((item) => item.url);

  return (
    <footer className="bg-ink text-zinc-300">
      <div className="container-page grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">

        {/* Hospital Info */}
        <div>
          <h3 className="font-display text-xl text-white">
            Green Pasture Hospital
          </h3>

          <p className="mt-4 max-w-xs text-sm leading-6">
            A multi-specialty hospital in Pokhara
            caring for families across western Nepal
            since 1988.
          </p>

          {/* Social Media: shown once a real address is set in hospitalData.js */}
          {social.length > 0 && (
            <div className="mt-6 flex gap-3">
              {social.map((item) => (
                <a key={item.name} href={item.url} target="_blank" rel="noreferrer" aria-label={item.name}
                  className="grid size-11 place-items-center rounded-full border border-white/20 text-sm font-bold hover:bg-white/10">
                  {item.short}
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-sm font-bold uppercase tracking-[.12em] text-primary">
            Quick Links
          </h4>

          <div className="mt-5 flex flex-col gap-3 text-sm">
            <Link to="/about">
              About Us
            </Link>

            <Link to="/departments">
              Departments
            </Link>

            <Link to="/news">
              News
            </Link>

            <Link to="/testimonials">
              Testimonials
            </Link>

            <Link to="/doctors">
              Find a Doctor
            </Link>

            <Link to="/packages">
              Health Packages
            </Link>

            <Link to="/appointment">
              Book Appointment
            </Link>

            <Link to="/pay-bill">
              Pay Bill Online
            </Link>

            <Link to="/contact">
              Contact Us
            </Link>
          </div>
        </div>

        {/* Departments */}
        <div>
          <h4 className="text-sm font-bold uppercase tracking-[.12em] text-primary">
            Departments
          </h4>

          <div className="mt-5 flex flex-col gap-3 text-sm">
            {departments.slice(0, 6).map((d) => (
              <Link key={d.id} to={`/doctors?department=${encodeURIComponent(d.name)}`}>{d.name}</Link>
            ))}
            <Link to="/departments" className="font-semibold text-primary">All departments</Link>
          </div>
        </div>

        {/* Contact */}
        <div>
          <h4 className="text-sm font-bold uppercase tracking-[.12em] text-primary">
            Reach Us
          </h4>

          <div className="mt-5 space-y-4 text-sm">

            <div className="flex gap-3">
              <MapPin
                size={18}
                className="shrink-0 text-primary"
              />

              <span>
                {HOSPITAL.address}
              </span>
            </div>

            <div className="flex gap-3">
              <Phone
                size={18}
                className="shrink-0 text-primary"
              />

              <div>
                <div>
                  {HOSPITAL.phone}
                </div>

                <div className="font-semibold text-emergency">
                  Emergency {HOSPITAL.emergency}
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <Mail
                size={18}
                className="shrink-0 text-primary"
              />

              <span>
                {HOSPITAL.email}
              </span>
            </div>

          </div>
        </div>

      </div>

      {/* Bottom Footer */}
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-zinc-400 sm:flex-row sm:items-center sm:justify-between">

          <span>
            © {new Date().getFullYear()} Green Pasture Hospital.
            All rights reserved.
          </span>

          <span>
            Online payments secured by eSewa.
          </span>

        </div>
      </div>
    </footer>
  );
}