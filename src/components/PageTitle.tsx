export function PageTitle({ title, lead }: { title: string; lead: string }) {
  return (
    <div className="mb-8 max-w-2xl">
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">{title}</h1>
      <p className="mt-3 text-lg text-muted">{lead}</p>
    </div>
  );
}
