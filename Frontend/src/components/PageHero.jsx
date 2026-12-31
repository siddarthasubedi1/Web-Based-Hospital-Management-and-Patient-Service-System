export default function PageHero({
    eyebrow,
    title,
    children,
}) {
    return (
        <section className="bg-ink py-16 text-white md:py-20">
            <div className="container-page">
                <p className="eyebrow">
                    {eyebrow}
                </p>

                <h1 className="mt-4 max-w-4xl font-display text-4xl font-semibold leading-tight sm:text-5xl lg:text-6xl">
                    {title}
                </h1>

                {children && (
                    <p className="mt-5 max-w-3xl text-base leading-relaxed text-zinc-300 sm:text-lg">
                        {children}
                    </p>
                )}
            </div>
        </section>
    );
}