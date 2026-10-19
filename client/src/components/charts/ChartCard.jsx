export default function ChartCard({ title, description, empty, children }) {
  return (
    <section className="rounded-xl border border-line bg-white p-5">
      <h2 className="text-xl font-semibold">{title}</h2>
      {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
      <div className="mt-4 h-60">
        {empty ? (
          <p className="flex h-full items-center justify-center rounded-lg bg-paper px-4 text-center text-sm text-muted">{empty}</p>
        ) : (
          children
        )}
      </div>
    </section>
  );
}
