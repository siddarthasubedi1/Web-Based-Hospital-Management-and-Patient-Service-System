import {
    Link,
} from "react-router-dom";

export default function NotFound() {
    return (
        <section className="container-page py-28 text-center">
            <div className="font-display text-8xl text-zinc-200">
                404
            </div>

            <h1 className="mt-4 font-display text-4xl">
                Page not found
            </h1>

            <p className="mt-3 text-muted">
                The page you
                requested does not
                exist.
            </p>

            <Link
                to="/"
                className="btn-primary mt-7"
            >
                Return Home
            </Link>
        </section>
    );
}