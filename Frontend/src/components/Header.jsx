import {
  useState,
} from "react";

import {
  CalendarDays,
  Menu,
  Phone,
  X,
} from "lucide-react";

import {
  Link,
  NavLink,
  useNavigate,
} from "react-router-dom";

import {
  HOSPITAL,
} from "../data/hospitalData";

import {
  useAuth,
} from "../context/AuthContext";

const MORE = ["/services", "/news", "/testimonials", "/careers", "/pay-bill"];

const links = [
  [
    "/about",
    "About",
  ],

  [
    "/departments",
    "Departments",
  ],

  [
    "/doctors",
    "Find a Doctor",
  ],

  ["/services", "Services"],
  ["/news", "News"],
  ["/testimonials", "Testimonials"],
  ["/careers", "Careers"],
  [
    "/packages",
    "Health Packages",
  ],

  [
    "/pay-bill",
    "Pay Bill",
  ],

  [
    "/contact",
    "Contact",
  ],
];

export default function Header() {
  const [
    open,
    setOpen,
  ] = useState(false);

  const {
    user,
    logout,
  } = useAuth();

  const navigate =
    useNavigate();

  const signOut = () => {
    logout();

    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50 bg-ink text-white">
      <div className="border-b border-white/10 text-[12px] text-zinc-300">
        <div className="container-page flex min-h-9 items-center justify-between gap-4 py-2">
          <span className="truncate">
            {HOSPITAL.address} ·
            Open 24/7
          </span>

          <a
            href={`tel:${HOSPITAL.emergency}`}
            className="flex shrink-0 items-center gap-2 font-semibold text-emergency"
          >
            <Phone
              size={14}
            />

            Emergency{" "}
            {
              HOSPITAL.emergency
            }
          </a>
        </div>
      </div>

      <div className="container-page flex min-h-[76px] items-center justify-between gap-4 py-3">
        <Link
          to="/"
          className="flex items-center gap-3"
        >
          <span className="grid size-11 place-items-center rounded-full bg-primary font-display text-lg font-bold">
            G
          </span>

          <span className="leading-tight">
            <span className="block font-display text-[20px] font-semibold">
              Green Pasture
              Hospital
            </span>

            <span className="mt-1 block text-[11px] uppercase tracking-[.22em] text-zinc-300">
              Pokhara, Nepal
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 xl:flex">
          {links.filter(([to]) => !MORE.includes(to)).map(
            ([
              to,
              label,
            ]) => (
              <NavLink
                key={to}
                to={to}
                className={({
                  isActive,
                }) =>
                  `rounded-full px-3 py-2 text-[14px] font-medium transition hover:bg-white/10 ${isActive
                    ? "text-primary"
                    : "text-white"
                  }`
                }
              >
                {label}
              </NavLink>
            )
          )}
          <details className="group relative" onClick={(e) => e.target.closest("a") && e.currentTarget.removeAttribute("open")} onMouseLeave={(e) => e.currentTarget.removeAttribute("open")}>
            <summary className="cursor-pointer list-none rounded-full px-3 py-2 text-[14px] font-medium transition hover:bg-white/10">More ▾</summary>
            <div className="absolute right-0 top-full z-50 w-44 rounded-2xl border border-white/10 bg-ink p-2 shadow-2xl">
              {links.filter(([to]) => MORE.includes(to)).map(([to, label]) => (
                <NavLink key={to} to={to} className="block rounded-xl px-3 py-2 text-sm hover:bg-white/10">{label}</NavLink>
              ))}
            </div>
          </details>
        </nav>

        <div className="hidden shrink-0 items-center gap-2 sm:flex">
          {user ? (
            <>
              <Link
                to="/dashboard"
                title="Open my dashboard"
                className="whitespace-nowrap rounded-full px-3 py-1 text-center text-sm leading-tight text-zinc-200 transition hover:bg-white/10"
              >
                Hi, {user.fullName.split(" ")[0]}
                <span className="block text-[11px] text-primary">My dashboard</span>
              </Link>

              <button
                onClick={
                  signOut
                }
                className="btn-outline-light px-5 py-2 text-sm"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="btn-outline-light px-5 py-2 text-sm"
            >
              Login
            </Link>
          )}

          <Link
            to="/appointment"
            className="btn-primary hidden md:inline-flex"
          >
            <CalendarDays
              size={17}
            />

            Book Appointment
          </Link>
        </div>

        <button
          className="grid size-11 place-items-center rounded-full border border-white/25 xl:hidden"
          onClick={() =>
            setOpen(
              !open
            )
          }
          aria-label="Toggle navigation"
        >
          {open ? (
            <X />
          ) : (
            <Menu />
          )}
        </button>
      </div>

      {open && (
        <div className="border-t border-white/10 px-5 pb-5 xl:hidden">
          <nav className="container-page flex flex-col gap-1 pt-3">
            {links.map(
              ([
                to,
                label,
              ]) => (
                <NavLink
                  onClick={() =>
                    setOpen(
                      false
                    )
                  }
                  key={to}
                  to={to}
                  className="rounded-xl px-3 py-3 text-sm hover:bg-white/10"
                >
                  {label}
                </NavLink>
              )
            )}

            <Link
              onClick={() => setOpen(false)}
              to={user ? "/dashboard" : "/login"}
              className="btn-outline-light mt-2 text-center"
            >
              {user ? "My Dashboard" : "Login"}
            </Link>

            <Link
              onClick={() =>
                setOpen(
                  false
                )
              }
              to="/appointment"
              className="btn-primary mt-2"
            >
              Book Appointment
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}