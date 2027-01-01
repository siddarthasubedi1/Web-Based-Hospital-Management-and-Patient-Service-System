export default function Pager({ page, count, size = 10, onPage }) {
  const pages = Math.ceil(count / size);
  if (pages < 2) return null;
  return (
    <nav aria-label="Pages" className="mt-4 flex items-center justify-center gap-4 text-sm">
      <button type="button" disabled={page <= 1} onClick={() => onPage(page - 1)} className="underline disabled:opacity-40">Previous</button>
      <span>Page {page} of {pages}</span>
      <button type="button" disabled={page >= pages} onClick={() => onPage(page + 1)} className="underline disabled:opacity-40">Next</button>
    </nav>
  );
}
