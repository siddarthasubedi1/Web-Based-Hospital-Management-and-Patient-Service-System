export default function TestimonialCard({ name, message, rating }) {
  return (
    <figure className="card-ui flex flex-col gap-3 p-6">
      <span className="text-primary" aria-label={`${rating} out of 5`}>{"★".repeat(rating)}{"☆".repeat(5 - rating)}</span>
      <blockquote className="whitespace-pre-line text-muted">{message}</blockquote>
      <figcaption className="mt-auto font-semibold">{name}</figcaption>
    </figure>
  );
}
